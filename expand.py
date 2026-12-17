import subprocess,urllib.parse as u,concurrent.futures as f
terms=["vernacular architecture","traditional houses","vernacular housing","traditional dwellings","vernacular buildings","arquitectura vernácula","arquitetura vernacular","architecture vernaculaire","arquitectura popular","indigenous housing","stilt houses","earth sheltered buildings","windcatcher","traditional settlements","vernacular houses","traditional architecture","pit houses","igloo thermal","yurt thermal","tropical vernacular","courtyard houses","passive design cold climate","alpine vernacular","traditional villages","rammed earth buildings","vernacular dwellings","traditional housing","arquitetura popular","vernacular settlements","vernacular design"]
def get(i):
 url='https://api.openalex.org/works?'+u.urlencode({'filter':'title.search:'+terms[i],'sort':'cited_by_count:desc','per_page':100,'select':'id,title,publication_year,doi,cited_by_count,authorships,primary_location,open_access'})
 subprocess.run(['curl','-sSL','--retry','2',url,'-o',f'work/vern/{i}.json'])
if __name__=='__main__':list(f.ThreadPoolExecutor(3).map(get,range(0,len(terms))))
