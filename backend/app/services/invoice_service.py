from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import inch
import io
import os
from app.models import Rental, Car, User

def generate_invoice_pdf(rental: Rental, car: Car, user: User) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=letter,
        rightMargin=40, leftMargin=40,
        topMargin=50, bottomMargin=50
    )
    elements = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        name="InvoiceTitle",
        parent=styles["Heading1"],
        fontSize=24,
        textColor=colors.HexColor("#Eb334d"), # Reflecting primary aesthetic if available
        alignment=2 # Right align
    )
    bold_style = ParagraphStyle(name="BoldStyle", parent=styles["Normal"], fontName="Helvetica-Bold")
    
    # Absolute path to Drivify logo
    logo_path = "/Users/ali_bhatti/workspace/drivify/frontend/public/images/logo/drivify logo.PNG"
    
    img_element = ""
    if os.path.exists(logo_path):
        # Keep aspect ratio natively. 
        img_element = Image(logo_path, width=4.0*inch, height=1.2*inch, kind='proportional')
    else:
        img_element = Paragraph("<b>DRIVIFY</b>", styles["Heading2"])

    # Header section Table format (Logo Left, Title Right)
    header_data = [
        [img_element, Paragraph("INVOICE", title_style)]
    ]
    header_table = Table(header_data, colWidths=[4*inch, 3*inch])
    header_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (0, 0), 'LEFT'),
        ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 30))
    
    # Billing Info Section
    invoice_date = rental.created_at.strftime('%Y-%m-%d') if rental.created_at else "N/A"
    
    billing_data = [
        [Paragraph("<b>Invoice To:</b>", bold_style), Paragraph("<b>Booking Details:</b>", bold_style)],
        [Paragraph(user.name, styles["Normal"]), Paragraph(f"<b>Rental ID:</b> #{rental.id}", styles["Normal"])],
        [Paragraph(user.email, styles["Normal"]), Paragraph(f"<b>Date:</b> {invoice_date}", styles["Normal"])],
        ["", Paragraph(f"<b>Payment Method:</b> {rental.payment_method.value}", styles["Normal"])]
    ]
    billing_table = Table(billing_data, colWidths=[4.2*inch, 3*inch])
    billing_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    elements.append(billing_table)
    elements.append(Spacer(1, 30))
    
    # Mathematical Calculations
    raw_cost = rental.days * car.daily_rent
    discount = raw_cost - rental.total_cost
    
    # Itemized Table Section
    item_data = [
        ["Description", "Days", "Daily Rate", "Discount", "Total"]
    ]
    
    item_data.append([
        f"Car Rental: {car.year} {car.model}",
        str(rental.days),
        f"PKR {car.daily_rent:,.2f}",
        f"PKR -{discount:,.2f}" if discount > 0 else "-",
        f"PKR {rental.total_cost:,.2f}"
    ])
    
    # Final Table Style Design
    table_style = TableStyle([
        # Header Styling
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#0d6efd")), # Bootstrap Primary Blue
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
        ('TOPPADDING', (0, 0), (-1, 0), 10),
        # Body Lines
        ('ALIGN', (0, 1), (0, -1), 'LEFT'),
        ('ALIGN', (1, 1), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 12),
        ('TOPPADDING', (0, 1), (-1, -1), 12),
        ('LINEBELOW', (0, -1), (-1, -1), 1, colors.black),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.whitesmoke])
    ])
    
    item_table = Table(item_data, colWidths=[2.8*inch, 0.8*inch, 1.2*inch, 1.2*inch, 1.2*inch])
    item_table.setStyle(table_style)
    elements.append(item_table)
    elements.append(Spacer(1, 40))
    
    # Footer Section
    elements.append(Paragraph("Thank you for your trusting Drivify!", bold_style))
    elements.append(Paragraph("For any inquiries, please contact cleanly via support.drivify@gmail.com", styles["Normal"]))
    
    # Process PDF compilation natively
    doc.build(elements)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    
    # Systematically securely inject the physical file straight into the Frontend repository structure
    try:
        invoice_dir = "/Users/ali_bhatti/workspace/drivify/frontend/src/invoices"
        os.makedirs(invoice_dir, exist_ok=True)
        
        safe_name = str(user.name).replace(' ', '_')
        filename = f"{safe_name}_{invoice_date}.pdf"
        file_path = os.path.join(invoice_dir, filename)
        
        with open(file_path, "wb") as f:
            f.write(pdf_bytes)
            
    except Exception as e:
        print(f"Non-fatal error replicating physical pdf securely: {str(e)}")
        
    return pdf_bytes
