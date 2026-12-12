import json,subprocess,bisect,sys
import os
V=os.path.dirname(os.path.abspath(__file__))
L=json.load(open(f'{V}/lignes.json'))
dur=[round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',os.path.join(V,'..','..','public','voix','higgsfield',f'l{i:02d}.wav')],capture_output=True,text=True).stdout)*30) for i in range(len(L))]
anchor=[6,126,186,236,298,378,440,470,484,646,724,862,930,1006,1068,1144,1296,1434,1526,1632,1714,1772,1834,1936,1986,2046,2140,2252,2290,2420,2500,2584,2645,2742,2805,2873,2944,2944,2944,2944]
K=[(0,0),(300,300),(376,412),(415,472),(433,490),(480,630),(720,870),(1140,1340),(1620,1820),(1830,2083),(1936,2252),(2040,2365),(2250,2575),(2290,2660),(2400,2790),(2500,2900),(2580,3020),(2645,3160),(2742,3285),(2805,3365),(2873,3435),(2940,3502),(3150,None)]
GAP=7
def W(g):
    s=[k[0] for k in K]; i=bisect.bisect_right(s,g)-1
    s0,r0=K[i]; s1,r1=K[i+1] if i+1<len(K) else (None,None)
    if r1 is None: return r0+(g-s0)
    return r0+(g-s0)*(r1-r0)/(s1-s0)
starts=[];prev=-99
for i,a in enumerate(anchor):
    s=round(max(W(a),prev+GAP)); starts.append(s); prev=s+dur[i]
END=prev+36
K[-1]=(3150,END)
bad=0
for i in range(len(L)):
    lag=starts[i]-W(anchor[i])
    flag=' <<' if lag>12 else ''
    print(f"{i:2d} a{anchor[i]:5d} W{W(anchor[i]):7.1f} start {starts[i]:5d} end {starts[i]+dur[i]:5d} lag {lag:5.1f}{flag}  {L[i][1]}")
for j in range(1,len(K)):
    sl=(K[j][0]-K[j-1][0])/(K[j][1]-K[j-1][1]); print(K[j-1],K[j],'pente',round(sl,2), '!!' if sl>1.001 else '')
print('END',END,round(END/30,1),'s ; vote',END-round(W(2944)), 'img =', round((END-W(2944))/30,1),'s')
json.dump({'K':K,'starts':starts,'dur':dur,'END':END},open(os.path.join(V,'sched.json'),'w'),indent=1)
