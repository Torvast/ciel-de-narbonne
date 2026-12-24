import sys, re, math, datetime; sys.path.insert(0,'outils')
import importlib.util as u
s=u.spec_from_file_location('t','outils/surveiller-tcrb.py'); t=u.module_from_spec(s); s.loader.exec_module(t)
B='https://fermi.gsfc.nasa.gov/FTP/glast/data/lat/catalogs/asp/current/lightcurves/'
z=datetime.datetime(2001,1,1)
idx=t.telecharge('https://fermi.gsfc.nasa.gov/ssc/data/access/lat/msl_lc/',2_000_000).decode('latin-1'); N=sorted(set(re.findall(r'source/([\w.+-]+)',idx))); print(len(N),'sources',[n for n in N if re.search('Oph|Nova|Cyg|CrB|454|273',n)])
P='https://fermi.gsfc.nasa.gov/ssc/data/access/lat/msl_lc/source/'
F=[]
for n in ('T_CrB','RS_Oph','3C_454d3','3C_273'):
    h=t.telecharge(P+n,2_000_000).decode('latin-1'); m=re.findall(r'([\w.+-]+_86400\.lc)',h); print(n,m[:1] or h[h.find('.lc')-200:h.find('.lc')+40]); F+=m[:1]
for f in F:
    R=t.table_fits(t.telecharge(B+f,20_000_000)); K='FLUX_100_300000'; E='ERROR_100_300000'
    vals={r['UL_100_300000'] for r in R}; V=[r for r in R if r['UL_100_300000']!=b'T' and r[E]>0 and math.isfinite(r[K])]; H=[r for r in R if math.isfinite(r[K])]
    d=lambda r:(z+datetime.timedelta(seconds=r['START'])).strftime('%Y-%m-%d')
    print(f,len(R),'drapeaux',vals,'mesures',len(V),'max limite',max((r[K],d(r)) for r in H),'TS max',sorted(((round(r['TEST_STATISTIC'],1),d(r),r[K],r[E]) for r in H),reverse=True)[:4])
    print('   seuil dépassé :',[(d(r),r[K],round(r[K]/r[E],1)) for r in V if r[K]>=t.FLUX and r[K]/r[E]>=t.SIGMA][:12])
