"""Original support sheets: private PDFs generated from the same catalog."""
import json,hashlib,html
from pathlib import Path
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,KeepTogether,Image
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab import rl_config
rl_config.invariant=1
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[1]
MEDIA=ROOT/'content/support/media';OUT=ROOT/'output/pdf';OUT.mkdir(parents=True,exist_ok=True)
font=Path('C:/Windows/Fonts')
pdfmetrics.registerFont(TTFont('Lancelot',str(font/'arial.ttf')))
pdfmetrics.registerFont(TTFont('LancelotBold',str(font/'arialbd.ttf')))
pdfmetrics.registerFontFamily('Lancelot',normal='Lancelot',bold='LancelotBold')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle('TitleL',fontName='LancelotBold',fontSize=26,leading=31,textColor=HexColor('#102236'),spaceAfter=18))
styles.add(ParagraphStyle('HeadingL',fontName='LancelotBold',fontSize=12,leading=16,textColor=HexColor('#102236'),spaceBefore=13,spaceAfter=7,keepWithNext=True))
styles.add(ParagraphStyle('BodyL',fontName='Lancelot',fontSize=10,leading=14,textColor=HexColor('#34495b'),spaceAfter=6))
def para(text,style='BodyL'):
 for en,es in {'third':'tercera persona','past':'pasado','participle':'participio','ing':'forma -ing','affirmative':'afirmación','negative':'negación','question':'pregunta','shortAnswer':'respuesta breve','contraction':'contracción','subject':'sujeto','object':'objeto','possessiveDeterminer':'determinante posesivo','possessivePronoun':'pronombre posesivo','reflexive':'reflexivo'}.items():text=text.replace(en+':',es+':')
 return Paragraph(html.escape(text),styles[style])
catalog=json.loads((ROOT/'content/support/catalog.json').read_text(encoding='utf-8'))
manifest=json.loads((ROOT/'content/support/media-manifest.json').read_text(encoding='utf-8'))
manifest=[m for m in manifest if not m['id'].startswith('pdf-')]
report=[]
def footer(canvas,doc):
 canvas.saveState();canvas.setStrokeColor(HexColor('#c5a04d'));canvas.line(48,48,547,48)
 canvas.setFont('Lancelot',8);canvas.setFillColor(HexColor('#526474'));canvas.drawString(48,34,'LANCELOT MET · Tu taller de inglés · Apoyo auxiliar · v1')
 canvas.drawRightString(547,34,str(doc.page));canvas.restoreState()
for r in catalog:
 if r['body']['kind']!='download':continue
 fid=r['body']['fileId'];path=MEDIA/(fid+'.pdf')
 doc=SimpleDocTemplate(str(path),pagesize=(595.28,841.89),rightMargin=48,leftMargin=48,topMargin=40,bottomMargin=65,title=r['title'],author='LANCELOT MET',pageCompression=1)
 story=[Image(str(ROOT/'public/brand/lancelot-logo-official.png'),width=94,height=52,hAlign='LEFT'),Spacer(1,12),para(r['title'],'TitleL'),para(r['body']['description']),para('Consulta una idea, prueba un ejemplo propio y vuelve al taller para practicar con ayuda.')]
 for s in r['body']['sections']:
  story.append(KeepTogether([para(s['title'],'HeadingL'),*[para(line) for line in s['lines']]]))
 story.extend([Spacer(1,12),para('Llévalo a tu vida','HeadingL'),para('Escribe una frase que puedas usar hoy. Comprueba quién habla, qué acción expresa y qué contexto necesita. Si algo no encaja, consulta la referencia y prueba otra vez.'),para('Esta ficha no registra asistencia ni habilita materiales curriculares. Encuentra actividades, audio y ayudas en lancelotmet.com/portal/apoyo.')])
 doc.build(story,onFirstPage=footer,onLaterPages=footer)
 data=path.read_bytes();(OUT/path.name).write_bytes(data)
 reader=PdfReader(path);assert all(p.extract_text().strip() for p in reader.pages)
 manifest.append(dict(id=fid,path=path.name,mime='application/pdf',alt=r['title'],source='Contenido original LANCELOT MET; generado desde el catálogo de apoyo v1.',sha256=hashlib.sha256(data).hexdigest()))
 report.append(dict(id=fid,pages=len(reader.pages),bytes=len(data)))
(ROOT/'content/support/media-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
(OUT/'validation.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report))
