import sys, re, math, datetime; sys.path.insert(0,'outils')
import importlib.util as u
s=u.spec_from_file_location('t','outils/surveiller-tcrb.py'); t=u.module_from_spec(s); s.loader.exec_module(t)
B='https://fermi.gsfc.nasa.gov/FTP/glast/data/lat/catalogs/asp/current/lightcurves/'
z=datetime.datetime(2001,1,1)
idx=t.telecharge('https://fermi.gsfc.nasa.gov/ssc/data/access/lat/msl_lc/',2_000_000).decode('latin-1'); N=sorted(set(re.findall(r'source/([\w.+-]+)',idx))); print(len(N),'sources',[n for n in N if re.search('Oph|Nova|Cyg|CrB|454|273',n)])
D=t.telecharge(B,5_000_000).decode('latin-1'); F=[f for f in sorted(set(re.findall(r'href="([^"]+_86400\.lc)"',D)))]; print(len(F),[f for f in F if re.search('Oph|Nova|Cyg|CrB|454|273|V1|V9',f)])
for f in ['TCrB_86400.lc']+[f for f in F if re.search('Oph|Nova|V407|V1324|V959|454',f)][:5]:
    R=t.table_fits(t.telecharge(B+f,20_000_000)); K='FLUX_100_300000'; E='ERROR_100_300000'
    vals={r['UL_100_300000'] for r in R}; V=[r for r in R if r['UL_100_300000']!=b'T' and r[E]>0 and math.isfinite(r[K])]; H=[r for r in R if math.isfinite(r[K])]
    d=lambda r:(z+datetime.timedelta(seconds=r['START'])).strftime('%Y-%m-%d')
    print(f,len(R),'drapeaux',vals,'mesures',len(V),'max limite',max((r[K],d(r)) for r in H),'TS max',sorted(((round(r['TEST_STATISTIC'],1),d(r),r[K],r[E]) for r in H),reverse=True)[:4])
    print('   seuil dépassé :',[(d(r),r[K],round(r[K]/r[E],1)) for r in V if r[K]>=t.FLUX and r[K]/r[E]>=t.SIGMA][:12])
