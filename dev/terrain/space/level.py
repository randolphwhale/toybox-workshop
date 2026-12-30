# python3 level.py OUT.json : five space designs round a meadow, one every 72 degrees. Left half of an island = variant v2, right half = v1
import json,math,sys
P=[];n=0
def add(t,pos,props={},scale=(1,1,1),yaw=0):
    global n;n+=1;P.append(dict(id=f'p{n}',type=t,pos=[round(x,3) for x in pos],rot=0,yaw=round(yaw,3),scale=list(scale),props=props))
add('start',(0,.1,0),yaw=180)
add('terrain_block',(0,-3,0),dict(sides='v2'),(13/8,3,13/8))
ARMS=[('spaceMoon','Moon','Craters','Seas'),('spaceMars','Red planet','Ripples','Pebbles'),('spaceRock','Asteroid','Ore','Rubble'),('spaceAlien','Strange planet','Pods','Feelers'),('spaceGiant','Striped giant','Storms','Belts')]
where=[]
for k,(style,name,a,b) in enumerate(ARMS):
    yaw=-72*k; t=math.radians(yaw); c,s=math.cos(t),math.sin(t)
    def at(u,v): x,z=u,-v; return (x*c+z*s, -x*s+z*c)
    def block(w,h,d,u,y,v,side): x,z=at(u,v); add('terrain_block',(x,y,z),dict(sides=side,style=style),(w/8,h,d/8),yaw)
    block(3,.7,12.4,0,-.75,11.2,'v2')
    block(13.8,3,22,-5.1,-3,28,'v2'); block(10.2,3,22,7.3,-3,28,'v1')
    for sg,sd in((-1,'v2'),(1,'v1')):
        block(2.6,1.2,2.6,sg*4.0,0,23.2,sd); block(6.6,2.4,6,sg*8.1,0,26,sd); block(4.4,5,4.4,sg*8.8,0,33,sd)
    block(3.4,.7,3.4,-.2,3.0,31,'v2')
    def sign(text,u,v): x,z=at(u,v); add('signpost',(x,0,z),{'text':text},yaw=yaw)
    x,z=at(-.2,18.6); where.append(dict(name=name,style=style,at=[x,.1,z],yaw=180+yaw,fwd=[at(0,1)[0],at(0,1)[1]]))
json.dump(dict(name='Outer space terrain',version=1,settings=dict(killY=-20,skybox={'v':1,'base':'grass'}),parts=P,where=where),open(sys.argv[1],'w'))
