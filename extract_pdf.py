import PyPDF2

pdf_file = 'Individual Reports 2.pdf'

with open(pdf_file, 'rb') as file:
    reader = PyPDF2.PdfReader(file)
    print(f'Number of pages: {len(reader.pages)}')
    
    for i, page in enumerate(reader.pages):
        print(f'\n=== PAGE {i+1} ===')
        text = page.extract_text()
        print(text[:2000] if len(text) > 2000 else text)
