import pandas as pd
import json

excel_file = 'AOIO Assessment Questionnaire.xlsx'

# Read LEGEND sheet
print('=== LEGEND SHEET ===')
df_legend = pd.read_excel(excel_file, sheet_name='LEGEND', header=None)
for i in range(len(df_legend)):
    row_data = [str(v) for v in df_legend.iloc[i] if pd.notna(v)]
    if row_data:
        print(f'Row {i}: ' + ' | '.join(row_data))

print('\n=== SCORE INTERPRETATION SHEET ===')
df_score = pd.read_excel(excel_file, sheet_name='Score Interpretation Sheet', header=None)
for i in range(len(df_score)):
    row_data = [str(v) for v in df_score.iloc[i] if pd.notna(v)]
    if row_data:
        print(f'Row {i}: ' + ' | '.join(row_data))

# Extract questions
print('\n=== QUESTIONS ===')
df = pd.read_excel(excel_file, sheet_name='Detailed Data', header=None)
questions = {}
categories = {4: 'Alignment', 11: 'Openness', 18: 'Initiative', 25: 'Ownership'}

# Row 2 contains the questions
for col in range(4, 32):
    val = df.iloc[2, col]
    if pd.notna(val) and 'Total' not in str(val):
        questions[col] = str(val).strip()
        print(f'Col {col}: {val}')

# Extract all candidate data with scores
print('\n=== CANDIDATE SCORES ===')
df_data = pd.read_excel(excel_file, sheet_name='Detailed Data', header=None, skiprows=3)
candidates = []
for i in range(len(df_data)):
    email = df_data.iloc[i, 0]
    name = df_data.iloc[i, 1]
    designation = df_data.iloc[i, 2]
    department = df_data.iloc[i, 3]
    
    if pd.notna(email) and pd.notna(name) and str(email) != '-':
        # Get scores
        alignment_total = df_data.iloc[i, 10] if pd.notna(df_data.iloc[i, 10]) else 0
        openness_total = df_data.iloc[i, 17] if pd.notna(df_data.iloc[i, 17]) else 0
        initiative_total = df_data.iloc[i, 24] if pd.notna(df_data.iloc[i, 24]) else 0
        ownership_total = df_data.iloc[i, 31] if pd.notna(df_data.iloc[i, 31]) else 0
        
        candidate = {
            'email': str(email).strip(),
            'name': str(name).strip(),
            'designation': str(designation).strip() if pd.notna(designation) else '',
            'department': str(department).strip() if pd.notna(department) else '',
            'scores': {
                'alignment': int(alignment_total) if alignment_total else 0,
                'openness': int(openness_total) if openness_total else 0,
                'initiative': int(initiative_total) if initiative_total else 0,
                'ownership': int(ownership_total) if ownership_total else 0
            }
        }
        candidates.append(candidate)
        print(f'{name}: A={alignment_total}, O={openness_total}, I={initiative_total}, O={ownership_total}')

print(f'\nTotal candidates with valid data: {len(candidates)}')
