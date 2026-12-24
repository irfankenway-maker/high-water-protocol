import sys
from PIL import Image
w=int(sys.argv[1]); L=sys.argv[3:]; n=int(sys.argv[2]); T=[Image.open(f'shots/{k}.jpg') for k in L]; h=T[0].height*w//T[0].width
im=Image.new('RGB',(w*n,h*((len(L)+n-1)//n)))
for i,t in enumerate(T): im.paste(t.resize((w,h)),(i%n*w,i//n*h))
im.save('shots/sheet.jpg',quality=88)
