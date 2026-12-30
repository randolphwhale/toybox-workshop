# The six Dessert designs in one level, round a small meadow island: python3 level.py OUT.json
# (Slopes and hills are not joined to the blocks: blocks joined to them lose their relief and icing for now.) Each design has an island of its own: its two looks left and right, with blocks to climb, a slope, a hill and a ledge between them.
import json,sys
SETS=[ # style, name, left look, right look, centre of the island's near edge, direction (0 forward, 1 right, 2 back, 3 left)
 ('dessertCake','Layer Cake','Sliced','Frilled',(0,-21),0),
 ('dessertIce','Ice Cream','Waffle','Flavours',(14,-13.5),1),
 ('dessertChocolate','Chocolate','Tablet','Wafer',(14,13.5),1),
 ('dessertJelly','Jelly','Moulded','Layered',(0,21),2),
 ('dessertBiscuit','Biscuit','Gingerbread','Macaron',(-14,13.5),3),
 ('dessertCandy','Candy','Rock','Allsorts',(-14,-13.5),3)]
P=[];n=0;arms=[]
def add(t,pos,props={},scale=(1,1,1),yaw=0):
    global n;n+=1;P.append(dict(id=f'p{n}',type=t,pos=[round(x,3) for x in pos],rot=0,yaw=yaw,scale=list(scale),props=props))
add('start',(0,.1,0),yaw=180)
def block(w,h,d,x,y,z,style,sides,**more): add('terrain_block',(x,y,z),dict(sides=sides,**({'style':style} if style else {}),**more),(w/8,h,d/8))
block(10,3,28,0,-3,0,None,'v2')
FACE=[0,-90,180,90]
for style,name,a,b,(ex,ez),k in SETS:
    at=lambda u,v:[(ex+u,ez-v),(ex+v,ez+u),(ex-u,ez+v),(ex-v,ez-u)][k]   # u to the right, v onward
    def b_(w,h,d,u,y,v,s): x,z=at(u,v); block(*((w,h,d) if k%2==0 else (d,h,w)),x,y,z,style,s)
    gap=7 if k%2==0 else 9
    b_(3,.7,gap-.3,0,-.75,-gap/2,'v2')
    b_(12,3,23,-6,-3,11.5,'v2'); b_(12,3,23,6,-3,11.5,'v1')
    for sg,s in((-1,'v2'),(1,'v1')):
        b_(2.4,1.2,2.4,sg*2.9,0,8.4,s); b_(7,2.4,5.5,sg*7.6,0,12.2,s); b_(4.6,5,4.6,sg*8.8,0,19,s)
        x,z=at(sg*3.2,19); add('land_hill',(x,0,z),dict(style=style,sides=s,dome=60,join='off'),(.62,.75,.62))
        x,z=at(sg*8.6,6.95); add('land_slope',(x,0,z),dict(style=style,sides=s,join='off'),(3.4/8,2.4/3,5/8),yaw=FACE[k])
    b_(3.4,.7,3.4,0,3.0,14.6,'v2')
    for text,u,v in((name,2.6,1.4),(a,-6,2.2),(b,6,2.2)): x,z=at(u,v); add('signpost',(x,0,z),{'text':text},yaw=FACE[k])
    mx,mz=at(0,11.5); x,z=at(0,2.2); arms.append(dict(name=name,style=style,looks=[a,b],mid=[mx,mz],half=[12,11.5] if k%2==0 else [11.5,12],at=[x,.05,z],yaw=[180,90,0,-90][k]))
arms.insert(0,dict(name='The meadow in the middle',style='meadow',looks=['',''],mid=[0,0],half=[5,14],at=[0,.05,0],yaw=180))
json.dump(dict(name='Dessert terrain',version=1,settings=dict(killY=-20,skybox={'v':1,'base':'grass'}),parts=P,where=[dict(name='Dessert',at=[0,.05,0],designs=arms)]),open(sys.argv[1],'w'))
print(len(P),'parts')
