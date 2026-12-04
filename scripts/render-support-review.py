from pathlib import Path
import json
import pypdfium2 as pdfium
from PIL import Image,ImageOps,ImageDraw
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'deliverables/support-review';OUT.mkdir(parents=True,exist_ok=True)
thumbs=[]
for p in (ROOT/'output/pdf').glob('*.pdf'):
 doc=pdfium.PdfDocument(p)
 for i,page in enumerate(doc):
  im=page.render(scale=1).to_pil().convert('RGB');im.save(OUT/(p.stem+f'-{i+1:02}.png'))
  im.thumbnail((248,350));tile=Image.new('RGB',(270,385),'#e9eef2');tile.paste(im,((270-im.width)//2,22));ImageDraw.Draw(tile).text((8,368),p.stem+f' / {i+1}',fill='black');thumbs.append(tile)
for offset in range(0,len(thumbs),12):
 board=Image.new('RGB',(1080,385*3),'white')
 for j,im in enumerate(thumbs[offset:offset+12]):board.paste(im,((j%4)*270,(j//4)*385))
 board.save(OUT/f'pdf-contact-{offset//12+1}.jpg',quality=90)
sceneids=['welcome','home','study','work','shop','cafe','transport','help'];board=Image.new('RGB',(1200,850),'white')
for i,id in enumerate(sceneids):
 im=Image.open(ROOT/'content/support/media'/f'{id}.webp');im.thumbnail((380,250));x=(i%3)*400;y=(i//3)*280;board.paste(im,(x,y));ImageDraw.Draw(board).text((x+8,y+252),id,fill='black')
board.save(OUT/'scenes-contact.jpg',quality=92)
print(f'Rendered {len(thumbs)} PDF pages and 8 scenes.')
