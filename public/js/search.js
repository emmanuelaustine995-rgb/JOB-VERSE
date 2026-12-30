import { $, h, api, jobCard, renderChrome, KIND, t } from './common.js';
renderChrome('search');

const state = Object.fromEntries(new URLSearchParams(location.search));
// Kenya is the default home market; visitors can choose any supported country.
if (!state.country) state.country = 'KE';
let meta = null, reqId = 0, timer = null;
const fields = ['q', 'location', 'country', 'category'];
const QUALIFICATION_TERMS = {
 'no-formal':'no formal education no qualification labourer cleaner farm hand loader domestic worker helper general worker',
 primary:'primary school basic education',
 kcse:'KCSE secondary school high school leaver',
 'no-experience':'no experience entry level trainee junior assistant',
 certificate:'certificate artisan trade test craft certificate technician',
 diploma:'diploma higher diploma',
 degree:'bachelor degree graduate',
 masters:'masters postgraduate MSc MBA MA',
 phd:'PhD doctorate doctoral researcher research fellow'
};
const REGION_OPTIONS = {
 KE:'Baringo|Bomet|Bungoma|Busia|Elgeyo-Marakwet|Embu|Garissa|Homa Bay|Isiolo|Kajiado|Kakamega|Kericho|Kiambu|Kilifi|Kirinyaga|Kisii|Kisumu|Kitui|Kwale|Laikipia|Lamu|Machakos|Makueni|Mandera|Marsabit|Meru|Migori|Mombasa|Murang’a|Nairobi City|Nakuru|Nandi|Narok|Nyamira|Nyandarua|Nyeri|Samburu|Siaya|Taita-Taveta|Tana River|Tharaka-Nithi|Trans Nzoia|Turkana|Uasin Gishu|Vihiga|Wajir|West Pokot',
 NG:'Abia|Adamawa|Akwa Ibom|Anambra|Bauchi|Bayelsa|Benue|Borno|Cross River|Delta|Ebonyi|Edo|Ekiti|Enugu|Federal Capital Territory (Abuja)|Gombe|Imo|Jigawa|Kaduna|Kano|Katsina|Kebbi|Kogi|Kwara|Lagos|Nasarawa|Niger|Ogun|Ondo|Osun|Oyo|Plateau|Rivers|Sokoto|Taraba|Yobe|Zamfara',
 GH:'Ahafo|Ashanti|Bono|Bono East|Central|Eastern|Greater Accra|North East|Northern|Oti|Savannah|Upper East|Upper West|Volta|Western|Western North',
 UG:'Central Region|Eastern Region|Northern Region|Western Region',
 TZ:'Arusha|Dar es Salaam|Dodoma|Geita|Iringa|Kagera|Katavi|Kigoma|Kilimanjaro|Lindi|Manyara|Mara|Mbeya|Morogoro|Mtwara|Mwanza|Njombe|Pemba North|Pemba South|Pwani|Rukwa|Ruvuma|Shinyanga|Simiyu|Singida|Songwe|Tabora|Tanga|Zanzibar North|Zanzibar South|Zanzibar West',
 RW:'City of Kigali|Eastern Province|Northern Province|Southern Province|Western Province',
 ZM:'Central|Copperbelt|Eastern|Luapula|Lusaka|Muchinga|Northern|North-Western|Southern|Western',
 ZA:'Eastern Cape|Free State|Gauteng|KwaZulu-Natal|Limpopo|Mpumalanga|North West|Northern Cape|Western Cape',
 ET:'Addis Ababa|Afar|Amhara|Benishangul-Gumuz|Central Ethiopia|Dire Dawa|Gambela|Harari|Oromia|Sidama|Somali|South Ethiopia|South West Ethiopia|Tigray',
 US:'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|District of Columbia',
 CA:'Alberta|British Columbia|Manitoba|New Brunswick|Newfoundland and Labrador|Northwest Territories|Nova Scotia|Nunavut|Ontario|Prince Edward Island|Quebec|Saskatchewan|Yukon',
 AU:'Australian Capital Territory|New South Wales|Northern Territory|Queensland|South Australia|Tasmania|Victoria|Western Australia',
 IN:'Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chhattisgarh|Goa|Gujarat|Haryana|Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|Uttarakhand|West Bengal|Delhi',
 DE:'Baden-Württemberg|Bavaria|Berlin|Brandenburg|Bremen|Hamburg|Hesse|Mecklenburg-Vorpommern|Lower Saxony|North Rhine-Westphalia|Rhineland-Palatinate|Saarland|Saxony|Saxony-Anhalt|Schleswig-Holstein|Thuringia',
 GB:'England|Scotland|Wales|Northern Ireland',
 FR:'Auvergne-Rhône-Alpes|Bourgogne-Franche-Comté|Brittany|Centre-Val de Loire|Corsica|Grand Est|Hauts-de-France|Île-de-France|Normandy|Nouvelle-Aquitaine|Occitanie|Pays de la Loire|Provence-Alpes-Côte d’Azur'
};
function refreshSearchOptions(){
 if(!meta)return;
 const countrySelect=$('#country'),categorySelect=$('#category');
 const selectedCountry=countrySelect.value||state.country||'',selectedCategory=categorySelect.value||state.category||'';
 const localNames=new Intl.DisplayNames([document.documentElement.lang||'en'],{type:'region'}),englishNames=new Intl.DisplayNames(['en'],{type:'region'});
 const countryFirst=countrySelect.querySelector('option[value=""]')?.cloneNode(true),categoryFirst=categorySelect.querySelector('option[value=""]')?.cloneNode(true);
 if(countryFirst){countrySelect.replaceChildren(countryFirst);for(const [code,name] of Object.entries(meta.countries||{})){const local=localNames.of(code);countrySelect.append(h('option',{value:code},local&&local!==code?local:name||englishNames.of(code)||code));}countrySelect.value=selectedCountry;}
 const categoryKeys={tech:'industryTech',engineering:'industryEngineering',health:'industryHealth',finance:'industryFinance',education:'industryEducation',ngo:'industryNgo',hospitality:'industryHospitality',creative:'industryCreative',sales:'industrySales',logistics:'industryLogistics',agri:'industryAgriculture',legal:'industryLegal',admin:'industryAdmin',business:'industryBusiness',energy:'industryEnergy',collections:'industryCollections',auctioneering:'industryAuctioneering',domestic:'industryDomestic',cleaning:'industryCleaning',trades:'industryTrades',customerCare:'industryCustomerCare',manufacturing:'industryManufacturing',security:'industrySecurity',science:'industryScience',public:'industryPublic',other:'industryOther'};
 if(categoryFirst){categorySelect.replaceChildren(categoryFirst);for(const [code,name] of Object.entries(meta.categories||{}))categorySelect.append(h('option',{value:code},t(categoryKeys[code]||'industryOther',name)));categorySelect.value=selectedCategory;}
}
function refreshRegions(){
 const input=$('#region'), list=$('#regionOptions'), code=$('#country').value, options=(REGION_OPTIONS[code]||'').split('|').filter(Boolean);
 list.replaceChildren(...options.map(name=>h('option',{value:name})));
 input.disabled=!code;input.placeholder=code?(options.length?t('chooseOrTypeRegion'):t('typeStateProvinceRegion')):t('chooseCountryFirst');
 input.value=state.region||'';
}

$('#filtersBox').open = false;

function syncUrl() {
  const p = new URLSearchParams();
  for (const k of [...fields, 'region', 'kind', 'page', 'pageSize', 'qualification']) if (state[k]) p.set(k, state[k]);
  history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
}

const CATEGORY_TERMS = {
  agri: 'farm worker harvest picker fruit picking livestock dairy greenhouse agronomy agricultural labour',
  finance: 'bank microfinance insurance accounting fintech lending loans credit SACCO collections debt recovery',
  collections: 'debt collection debt recovery receivables credit control repossession field collector call centre',
  auctioneering: 'auctioneer auctioneering asset disposal repossession valuation process server',
  domestic: 'domestic worker house help nanny babysitter gardener household assistant home carer',
  cleaning: 'cleaner janitor sanitation laundry housekeeping facilities waste collection',
  trades: 'mason carpenter welder painter plumber electrician mechanic artisan fundi technician',
  customerCare: 'customer care customer service call centre contact centre help desk support agent',
  business: 'administration office operations business management',
  creative: 'arts media design photography writing film',
  health: 'nurse healthcare clinic pharmacy public health',
  education: 'teacher tutor training education',
  tech: 'IT software developer AI data cybersecurity',
  engineering: 'construction electrician plumber mason welder technician',
  ngo: 'NGO humanitarian community development field officer',
  sales: 'sales retail shop cashier marketing merchandising',
  logistics: 'driver delivery warehouse transport',
  hospitality: 'hotel restaurant catering waiter housekeeping tourism',
  legal: 'legal paralegal compliance governance',
  energy: 'renewable energy solar power oil gas environment climate',
  manufacturing: 'factory production operator packaging quality control assembly',
  science: 'research laboratory scientist field research data collection',
  public: 'government civil service county public administration regulatory jobs'
};

const COUNTRY_BOARDS = {
  KE:[['VacancyKE — verified employer vacancies','vacancy.co.ke'],['BrighterMonday Kenya','brightermonday.co.ke'],['Fuzu','fuzu.com'],['MyJobMag Kenya','myjobmag.co.ke'],['Career Point Kenya','careerpointkenya.co.ke'],['National Employment Authority jobs','neaims.go.ke'],['Public Service Commission Kenya','publicservice.go.ke']],
  NG:[['WorkNigeria — employer-linked vacancies','worknigeria.ng'],['Jobberman','jobberman.com'],['MyJobMag Nigeria','ng.myjobmag.com'],['Hot Nigerian Jobs','hotnigerianjobs.com']],
  GH:[['Jobberman Ghana','jobberman.com.gh'],['Jobs in Ghana','jobsinghana.com'],['MyJobMag Ghana','gh.myjobmag.com']],
  UG:[['Great Uganda Jobs','greatugandajobs.com'],['BrighterMonday Uganda','brightermonday.co.ug']],
  RW:[['Job in Rwanda','jobinrwanda.com'],['Great Rwanda Jobs','greatrwandajobs.com']],
  TZ:[['Ajira Portal','portal.ajira.go.tz'],['Zoom Tanzania','zoomtanzania.com']],
  ZM:[['Go Zambia Jobs','gozambiajobs.com'],['Careers24 Zambia','careers24.com']],
  ZA:[['Careers24 South Africa','careers24.com'],['PNet','pnet.co.za'],['CareerJunction','careerjunction.co.za']],
  ET:[['Ethiojobs','ethiojobs.net'],['GeezJobs','geezjobs.com']],
  US:[['USA seasonal jobs — Department of Labor','seasonaljobs.dol.gov'],['USAJOBS','usajobs.gov'],['CareerOneStop','careeronestop.org']],
  GB:[['Find a job — GOV.UK','findajob.dwp.gov.uk'],['Reed','reed.co.uk'],['Totaljobs','totaljobs.com']],
  CA:[['Job Bank — foreign candidates','jobbank.gc.ca'],['Job Bank — temporary foreign workers','jobbank.gc.ca'],['Workopolis','workopolis.com']],
  AU:[['SEEK Australia','seek.com.au'],['Workforce Australia','workforceaustralia.gov.au']],
  DE:[['Arbeitsagentur','arbeitsagentur.de'],['StepStone Germany','stepstone.de']],
  FR:[['France Travail','francetravail.fr'],['APEC','apec.fr']],
  IN:[['Naukri','naukri.com'],['Foundit','foundit.in']],
  MW:[['Malawi Jobs','malawijobs.com'],['MyJobMag Malawi','mw.myjobmag.com']],
  ZW:[['VacancyMail Zimbabwe','vacancymail.co.zw'],['MyJobMag Zimbabwe','zw.myjobmag.com']],
  BW:[['Botswana Jobs','botswanajob.com'],['CareerPool Botswana','careerpool.bw']],
  NA:[['Namibia Jobs','namijob.com'],['CareerJet Namibia','careerjet.com.na']],
  MZ:[['Emprego Mozambique','emprego.co.mz'],[' emprego.co.mz','emprego.co.mz']],
  CM:[['Job in Cameroon','jobincamer.com'],['Emploi.cm','emploi.cm']],
  SN:[['Emploi Dakar','emploidakar.com'],['Senjob','senjob.com']],
  CI:[['Emploi.ci','emploi.ci'],['Novojob Côte d’Ivoire','novojob.com']],
  MA:[['ReKrute Morocco','rekrute.com'],['Emploi.ma','emploi.ma']],
  EG:[['Wuzzuf Egypt','wuzzuf.net'],['Forasna','forasna.com']],
  MU:[['MyJob.mu','myjob.mu'],['CareerHub Mauritius','careerhub.mu']],
  SL:[['JobSearch Sierra Leone','jobsearchsl.com']],
  LR:[['Jobs Liberia','jobsliberia.com']],
  GM:[['Gambia Jobs','gambiajobs.com']],
  LS:[['Lesotho Jobs','lesothojobs.com']],
  SZ:[['Eswatini Jobs','eswatinijobs.com']],
  CD:[['Emploi.cd','emploi.cd']],
  AO:[['Jobartis Angola','jobartis.com']],
  BR:[['Gupy Brazil','gupy.io'],['InfoJobs Brazil','infojobs.com.br']],
  MX:[['OCC México','occ.com.mx'],['Computrabajo México','computrabajo.com.mx']],
  JP:[['Hello Work Japan','hellowork.mhlw.go.jp'],['Daijob','daijob.com']],
  KR:[['Work24 Korea','work24.go.kr']],
  SG:[['MyCareersFuture Singapore','mycareersfuture.gov.sg'],['JobStreet Singapore','jobstreet.com.sg']],
  AE:[['Bayt UAE','bayt.com'],['GulfTalent UAE','gulftalent.com'],['Naukrigulf UAE','naukrigulf.com']],
  QA:[['Bayt Qatar','bayt.com'],['GulfTalent Qatar','gulftalent.com'],['Naukrigulf Qatar','naukrigulf.com'],['Qatar Living Jobs','qatarliving.com']],
  LU:[['Work in Luxembourg','workinluxembourg.com'],['ADEM Luxembourg','adem.public.lu'],['EURES','eures.europa.eu']],
  SA:[['Jadarat Saudi','jadarat.sa'],['Bayt Saudi','bayt.com']],
  NL:[['Werk.nl','werk.nl'],['Nationale Vacaturebank','nationalevacaturebank.nl']],
  IE:[['Jobs.ie','jobs.ie'],['IrishJobs','irishjobs.ie']],
  IT:[['Cliclavoro','cliclavoro.gov.it'],['InfoJobs Italy','infojobs.it']],
  ES:[['Empléate','empleate.gob.es'],['InfoJobs Spain','infojobs.net']],
  CH:[['Job-Room Switzerland','job-room.ch'],['Jobs.ch','jobs.ch']],
  SE:[['Arbetsförmedlingen','arbetsformedlingen.se'],['Platsbanken','arbetsformedlingen.se']],
  NO:[['Arbeidsplassen','arbeidsplassen.nav.no']],
  DK:[['Jobnet Denmark','jobnet.dk']],
  NZ:[['Seek New Zealand','seek.co.nz'],['Trade Me Jobs','trademe.co.nz/jobs']]
};
const SEARCH_TEXT = {
 en:{more:'More places to discover opportunities',intro:'We search connected employer feeds first. These links then search public job boards and official employer career pages using your selected country, sector and work type.',empty:'No matching vacancy came from the connected feeds in this search. That does not mean there are no jobs. Explore these live searches across external job boards and official employer websites.',open:'Search opportunities',status:'connected sources checked'},
 sw:{more:'Tafuta fursa kwenye tovuti nyingine',intro:'Kwanza tunakagua vyanzo vya waajiri vilivyounganishwa. Viungo hivi hutafuta bodi za kazi na tovuti rasmi za waajiri kulingana na nchi, sekta na aina ya kazi uliyochagua.',empty:'Hakuna nafasi inayolingana iliyopatikana kwenye vyanzo vilivyounganishwa. Hii haimaanishi kuwa hakuna kazi. Tafuta kwenye bodi nyingine za kazi na tovuti rasmi za waajiri.',open:'Tafuta fursa',status:'vyanzo vilivyounganishwa vimekaguliwa'},
 fr:{more:'Découvrez des offres sur d’autres sites',intro:'Nous consultons d’abord les flux des employeurs, puis ces liens recherchent sur les sites d’emploi publics et les pages carrière officielles selon votre pays, secteur et type de travail.',empty:'Aucune offre correspondante dans les flux connectés. Cela ne signifie pas qu’il n’y a pas d’emplois. Consultez les recherches externes et les sites officiels des employeurs.',open:'Rechercher des opportunités',status:'sources connectées consultées'},
 de:{more:'Weitere Stellenangebote entdecken',intro:'Zuerst prüfen wir verbundene Arbeitgeber-Feeds. Diese Links durchsuchen anschließend Jobbörsen und offizielle Karriereseiten passend zu Land, Branche und Arbeitsart.',empty:'In den verbundenen Feeds wurde keine passende Stelle gefunden. Das bedeutet nicht, dass es keine Jobs gibt. Durchsuchen Sie externe Jobbörsen und offizielle Karriereseiten.',open:'Möglichkeiten suchen',status:'verbundene Quellen geprüft'},
 es:{more:'Descubre oportunidades en otros sitios',intro:'Primero consultamos las fuentes de empleadores conectadas. Estos enlaces buscan después en bolsas de empleo y páginas oficiales según país, sector y tipo de trabajo.',empty:'No encontramos una vacante coincidente en las fuentes conectadas. Eso no significa que no existan empleos. Explora bolsas externas y páginas oficiales de empleadores.',open:'Buscar oportunidades',status:'fuentes conectadas consultadas'},
 pt:{more:'Descubra oportunidades noutros sites',intro:'Primeiro consultamos as fontes de empregadores ligadas. Estes links pesquisam depois em sites de emprego e páginas oficiais conforme país, setor e tipo de trabalho.',empty:'Não encontrámos uma vaga correspondente nas fontes ligadas. Isso não significa que não existam empregos. Pesquise em sites externos e páginas oficiais dos empregadores.',open:'Pesquisar oportunidades',status:'fontes ligadas consultadas'},
 ar:{more:'اكتشف فرصاً في مواقع أخرى',intro:'نبحث أولاً في مصادر أصحاب العمل المتصلة، ثم تبحث هذه الروابط في مواقع التوظيف وصفحات التوظيف الرسمية وفق البلد والقطاع ونوع العمل.',empty:'لم نعثر على وظيفة مطابقة في المصادر المتصلة. هذا لا يعني عدم وجود وظائف. استكشف مواقع التوظيف الخارجية وصفحات أصحاب العمل الرسمية.',open:'ابحث عن فرص',status:'تم فحص المصادر المتصلة'},
 hi:{more:'अन्य वेबसाइटों पर अवसर खोजें',intro:'हम पहले जुड़े नियोक्ता फ़ीड खोजते हैं। फिर ये लिंक आपके देश, क्षेत्र और काम के प्रकार के अनुसार सार्वजनिक जॉब बोर्ड और आधिकारिक करियर पेज खोजते हैं।',empty:'जुड़े स्रोतों में कोई मेल खाती रिक्ति नहीं मिली। इसका अर्थ यह नहीं कि नौकरियाँ उपलब्ध नहीं हैं। बाहरी जॉब बोर्ड और आधिकारिक करियर वेबसाइटें देखें।',open:'अवसर खोजें',status:'जुड़े स्रोत जाँचे गए'},
 zh:{more:'在其他网站发现机会',intro:'我们先查询已连接的雇主职位源，然后根据所选国家、行业和工作类型搜索公开招聘网站及雇主官方招聘页面。',empty:'连接的职位源中暂未找到匹配职位。这并不代表没有工作。请继续查看外部招聘网站和雇主官方招聘页面。',open:'搜索机会',status:'已检查连接来源'},
 bn:{more:'অন্যান্য ওয়েবসাইটে সুযোগ খুঁজুন',intro:'প্রথমে সংযুক্ত নিয়োগকর্তার ফিড খোঁজা হয়। এরপর এই লিংকগুলো আপনার দেশ, খাত ও কাজের ধরন অনুযায়ী চাকরির সাইট এবং অফিসিয়াল ক্যারিয়ার পেজ খোঁজে।',empty:'সংযুক্ত ফিডে মিলে যাওয়া পদ পাওয়া যায়নি। এর মানে চাকরি নেই তা নয়। বাইরের চাকরির সাইট ও নিয়োগকর্তার অফিসিয়াল পেজ দেখুন।',open:'সুযোগ খুঁজুন',status:'সংযুক্ত উৎস পরীক্ষা করা হয়েছে'},
 ur:{more:'دوسری ویب سائٹس پر مواقع تلاش کریں',intro:'ہم پہلے منسلک آجر فیڈز تلاش کرتے ہیں، پھر یہ لنکس آپ کے ملک، شعبے اور کام کی قسم کے مطابق جاب بورڈز اور سرکاری کیریئر صفحات تلاش کرتے ہیں۔',empty:'منسلک فیڈز میں موزوں آسامی نہیں ملی۔ اس کا مطلب یہ نہیں کہ نوکریاں موجود نہیں۔ بیرونی جاب بورڈز اور آجر کی سرکاری ویب سائٹس دیکھیں۔',open:'مواقع تلاش کریں',status:'منسلک ذرائع چیک کیے گئے'},
 am:{more:'በሌሎች ድረ-ገጾች እድሎችን ያግኙ',intro:'መጀመሪያ የተገናኙ የአሰሪ ምንጮችን እንፈልጋለን። ከዚያ እነዚህ አገናኞች በአገር፣ ዘርፍ እና የሥራ አይነት መሠረት ይፈልጋሉ።',empty:'በተገናኙ ምንጮች ውስጥ ተዛማጅ ሥራ አልተገኘም። ይህ ሥራ የለም ማለት አይደለም። ሌሎች የሥራ ድረ-ገጾችን ይመልከቱ።',open:'እድሎችን ፈልግ',status:'የተገናኙ ምንጮች ተፈትሸዋል'},
 ha:{more:'Nemo damarmaki a wasu shafuka',intro:'Da farko muna bincika hanyoyin masu daukar aiki da aka haɗa. Waɗannan hanyoyin suna bincika shafukan ayyuka da shafukan daukar ma’aikata na hukuma bisa ƙasa, fanni da nau’in aiki.',empty:'Ba a sami aikin da ya dace a hanyoyin da aka haɗa ba. Wannan ba yana nufin babu ayyuka ba. Duba sauran shafukan ayyuka da na hukuma.',open:'Nemo damarmaki',status:'an bincika hanyoyin da aka haɗa'},
 yo:{more:'Ṣàwárí àǹfààní lórí àwọn ojúlé mìíràn',intro:'A kọ́kọ́ ṣàyẹ̀wò àwọn orísun agbanisíṣẹ́ tí a so pọ̀. Àwọn ìjápọ̀ wọ̀nyí yóò wá iṣẹ́ ní àwọn ojúlé iṣẹ́ àti ojúlé iṣẹ́ òṣìṣẹ́ gẹ́gẹ́ bí orílẹ̀-èdè àti ẹ̀ka rẹ.',empty:'A kò rí iṣẹ́ tó bá mu nínú àwọn orísun tí a so pọ̀. Èyí kò túmọ̀ sí pé kò sí iṣẹ́. Ṣàyẹ̀wò àwọn ojúlé iṣẹ́ míì àti ojúlé osìṣẹ́.',open:'Wá àǹfààní',status:'a ti ṣàyẹ̀wò àwọn orísun'},
 rw:{more:'Shakisha amahirwe ku zindi mbuga',intro:'Tubanza kugenzura amakuru y’akazi atangwa n’abakoresha twahuje. Izi linki zishakisha ku mbuga z’akazi no ku mbuga zemewe z’abakoresha hakurikijwe igihugu n’urwego.',empty:'Nta kazi kajyanye n’ishakisha kabonetse mu makuru twahuje. Ntibivuze ko nta kazi gahari. Reba izindi mbuga z’akazi n’iz’abakoresha.',open:'Shakisha amahirwe',status:'amakuru yahujwe yagenzuwe'},
 so:{more:'Ka raadi fursado bogag kale',intro:'Marka hore waxaan eegnaa ilaha shaqo-bixiyeyaasha ee ku xiran. Xiriirradani waxay ka baadhaan bogagga shaqooyinka iyo bogagga rasmiga ah iyadoo lagu salaynayo dalka iyo qaybta.',empty:'Ilaha ku xiran lagama helin shaqo ku habboon. Taas macnaheedu ma aha in shaqooyin jirin. Ka eeg bogagga shaqooyinka kale iyo bogagga rasmiga ah.',open:'Raadi fursado',status:'ilaha ku xiran waa la hubiyey'}
};
function searchCopy(key){
 const lang=localStorage.getItem('nh-language')||'auto';
 const extra={
  pt:{more:'Descubra oportunidades noutros sites',intro:'Primeiro consultamos os feeds de empregadores ligados. Estes links pesquisam depois em portais de emprego e páginas oficiais.',empty:'Nenhuma vaga correspondente foi encontrada nos feeds ligados. Isso não significa que não existam empregos.',open:'Pesquisar oportunidades',status:'fontes ligadas verificadas'},
  ar:{more:'اكتشف فرصًا في مواقع أخرى',intro:'نفحص أولاً مصادر الوظائف المتصلة، ثم تبحث هذه الروابط في مواقع التوظيف وصفحات أصحاب العمل الرسمية.',empty:'لم نعثر على وظيفة مطابقة في المصادر المتصلة. هذا لا يعني عدم وجود وظائف.',open:'ابحث عن فرص',status:'مصادر متصلة تم فحصها'},
  hi:{more:'अन्य वेबसाइटों पर अवसर खोजें',intro:'पहले जुड़े हुए नियोक्ता स्रोतों की जाँच होती है। ये लिंक फिर नौकरी वेबसाइटों और आधिकारिक करियर पेजों पर खोजते हैं।',empty:'जुड़े स्रोतों में मेल खाती नौकरी नहीं मिली। इसका अर्थ यह नहीं कि नौकरियाँ उपलब्ध नहीं हैं।',open:'अवसर खोजें',status:'जुड़े स्रोत जाँचे गए'},
  zh:{more:'在其他网站发现机会',intro:'我们先检查已连接的雇主职位来源，然后通过这些链接搜索招聘网站和官方招聘页面。',empty:'连接的职位来源中没有找到匹配职位。这并不代表没有工作。',open:'搜索机会',status:'已检查连接来源'},
  bn:{more:'অন্যান্য ওয়েবসাইটে সুযোগ খুঁজুন',intro:'প্রথমে সংযুক্ত নিয়োগকর্তার উৎস পরীক্ষা করা হয়। এরপর এই লিংকগুলো চাকরির সাইট ও অফিসিয়াল ক্যারিয়ার পেজে খোঁজে।',empty:'সংযুক্ত উৎসে মিলে যাওয়া চাকরি পাওয়া যায়নি। এর মানে এই নয় যে চাকরি নেই।',open:'সুযোগ খুঁজুন',status:'সংযুক্ত উৎস পরীক্ষা করা হয়েছে'},
  ur:{more:'دوسری ویب سائٹس پر مواقع دیکھیں',intro:'پہلے منسلک آجر ذرائع دیکھے جاتے ہیں، پھر یہ روابط جاب بورڈز اور سرکاری کیریئر صفحات تلاش کرتے ہیں۔',empty:'منسلک ذرائع میں کوئی مماثل ملازمت نہیں ملی۔ اس کا مطلب یہ نہیں کہ نوکریاں موجود نہیں۔',open:'مواقع تلاش کریں',status:'منسلک ذرائع دیکھے گئے'},
  am:{more:'በሌሎች ድረ-ገጾች እድሎችን ያግኙ',intro:'መጀመሪያ የተገናኙ የአሰሪ ምንጮችን እንፈትሻለን። ከዚያ እነዚህ አገናኞች የሥራ ጣቢያዎችን ይፈልጋሉ።',empty:'በተገናኙ ምንጮች ተስማሚ ሥራ አልተገኘም። ይህ ሥራ የለም ማለት አይደለም።',open:'እድሎችን ፈልግ',status:'የተገናኙ ምንጮች ተፈትሸዋል'},
  ha:{more:'Nemo damarmaki a wasu shafuka',intro:'Da farko muna duba hanyoyin ayyukan da aka haɗa, sannan waɗannan hanyoyin suna bincika shafukan aiki da na kamfanoni.',empty:'Ba a sami aikin da ya dace a hanyoyin da aka haɗa ba. Wannan ba yana nufin babu ayyuka ba.',open:'Nemo damarmaki',status:'an duba hanyoyin da aka haɗa'},
  yo:{more:'Ṣàwárí àǹfààní lórí àwọn ojúlé míì',intro:'A kọ́kọ́ ṣàyẹ̀wò àwọn orísun iṣẹ́ agbanisíṣẹ́ tó so pọ̀, lẹ́yìn náà àwọn ìjápọ̀ yìí á wá iṣẹ́ lórí àwọn ojúlé míì.',empty:'A kò rí iṣẹ́ tó bá mu nínú àwọn orísun tó so pọ̀. Èyí kò túmọ̀ sí pé kò sí iṣẹ́.',open:'Wá àǹfààní',status:'a ti ṣàyẹ̀wò àwọn orísun'},
  rw:{more:'Shakisha amahirwe ku zindi mbuga',intro:'Tubanza kugenzura amakuru y’akazi y’abakoresha twahuje. Iyi miyoboro ishakisha ku mbuga z’akazi no ku mbuga z’abakoresha.',empty:'Nta kazi kajyanye n’ibyo washakishije kabonetse mu makuru ahujwe. Ibi ntibivuze ko nta kazi kariho.',open:'Shakisha amahirwe',status:'amakuru ahujwe yasuzumwe'},
  so:{more:'Ka raadi fursado bogag kale',intro:'Marka hore waxaan hubinnaa ilaha shaqo ee ku xiran, dabadeed xiriirradani waxay ka raadiyaan bogagga shaqada iyo bogagga rasmiga ah.',empty:'Shaqo ku habboon lagama helin ilaha ku xiran. Taas macnaheedu ma aha in shaqooyin jirin.',open:'Raadi fursado',status:'ilaha ku xiran waa la hubiyey'}
 };
 const dict=extra[lang]||SEARCH_TEXT[lang]||SEARCH_TEXT.en;
 return dict[key]||SEARCH_TEXT.en[key];
}
const CASUAL_TASKS = {
  'Home & care':['house cleaning','laundry','ironing','dishwashing','cooking helper','babysitting','elderly companion','pet sitting','dog walking','gardening','grass cutting','compound sweeping','window cleaning','carpet washing','house sitting'],
  'Errands & delivery':['errand running','grocery shopping','parcel delivery','food delivery','bicycle delivery','motorbike delivery','market porter','luggage carrying','queueing assistant','handcart pushing'],
  'Shops & markets':['shop attendant','stall attendant','hawking','fruit selling','vegetable selling','car washing','motorbike washing','shoe shining','parking attendant','flyer distribution','street sweeping','snack selling'],
  'Construction & labour':['construction helper','loading and offloading','painting assistant','digging','brick carrying','concrete mixing','fence repair','roof repair','plumbing helper','electrical helper','welding helper','carpentry helper','furniture moving','site cleanup'],
  'Farm work':['weeding','planting','harvesting','fruit picking','tea picking','coffee picking','milking','herding','poultry care','crop sorting','greenhouse assistant'],
  'Events & hospitality':['waiter','kitchen helper','event setup','tent setup','usher','event security','event cleanup','catering helper','hotel housekeeping','barista'],
  'Skills & services':['tailoring','clothes mending','shoe repair','phone repair','bicycle repair','hair braiding','barbering','manicure','makeup artist','tutoring','typing','translation','photography assistant']
};
const CASUAL_SITES = {
  KE:[['VacancyKE','vacancy.co.ke'],['Fuzu','fuzu.com'],['BrighterMonday','brightermonday.co.ke'],['MyJobMag','myjobmag.co.ke'],['Corporate Staffing','corporatestaffing.co.ke'],['Jiji','jiji.co.ke'],['Lynk','lynk.co.ke'],['Kaziway','kaziway.com'],['KaziLynk','kazilynk.com/for-workers'],['Mavuno Organics seasonal and farm work','mavunoorganics.com/work-with-us']],
  UG:[['Jiji Uganda','jiji.ug'],['BrighterMonday Uganda','brightermonday.co.ug']],
  TZ:[['BrighterMonday Tanzania','brightermonday.co.tz'],['Zoom Tanzania','zoomtanzania.com']],
  RW:[['Job in Rwanda','jobinrwanda.com'],['Great Rwanda Jobs','greatrwandajobs.com']],
  ET:[['Ethiojobs','ethiojobs.net'],['GeezJobs','geezjobs.com']],
  NG:[['WorkNigeria','worknigeria.ng'],['Jiji Nigeria','jiji.ng'],['Jobberman','jobberman.com'],['MyJobMag Nigeria','ng.myjobmag.com']],
  GH:[['Jiji Ghana','jiji.com.gh'],['Jobberman Ghana','jobberman.com.gh'],['MyJobMag Ghana','gh.myjobmag.com']],
  ZA:[['SweepSouth','sweepsouth.com'],['Gumtree','gumtree.co.za'],['Careers24','careers24.com']],
  EG:[['Wuzzuf','wuzzuf.net'],['Forasna','forasna.com']],
  MA:[['Rekrute','rekrute.com'],['Emploi.ma','emploi.ma']],
  US:[['Instawork','instawork.com'],['Wonolo','wonolo.com'],['Taskrabbit','taskrabbit.com'],['Craigslist Gigs','craigslist.org'],['Indeed Flex','indeedflex.com'],['SeasonalJobs.gov','seasonaljobs.dol.gov']],
  CA:[['Kijiji','kijiji.ca'],['Canada Job Bank','jobbank.gc.ca']],
  MX:[['Computrabajo','mx.computrabajo.com']],
  BR:[['GetNinjas','getninjas.com.br']],
  GB:[['Indeed Flex','indeedflex.co.uk'],['Airtasker UK','airtasker.com/uk'],['Gumtree','gumtree.com']],
  IE:[['Jobs.ie','jobs.ie']],
  DE:[['Zenjob','zenjob.com'],['Kleinanzeigen','kleinanzeigen.de']],
  FR:[['StaffMe','staffme.fr']],
  ES:[['InfoJobs','infojobs.net'],['Job Today','jobtoday.com']],
  IT:[['Subito','subito.it']],
  NL:[['YoungOnes','youngones.com']],
  CH:[['Coople','coople.com']],
  AE:[['Dubizzle','dubizzle.com'],['Bayt','bayt.com'],['Naukrigulf','naukrigulf.com']],
  QA:[['Bayt','bayt.com'],['GulfTalent','gulftalent.com'],['Naukrigulf','naukrigulf.com'],['Qatar Living','qatarliving.com']],
  IN:[['Apna','apna.co'],['WorkIndia','workindia.in'],['Urban Company','urbancompany.com']],
  PK:[['Rozee','rozee.pk']],
  BD:[['Bdjobs','bdjobs.com']],
  PH:[['Jobstreet Philippines','ph.jobstreet.com']],
  MY:[['Jobstreet Malaysia','my.jobstreet.com']],
  ID:[['Jobstreet Indonesia','id.jobstreet.com']],
  JP:[['Townwork','townwork.net']],
  KR:[['Albamon','albamon.com']],
  AU:[['Airtasker','airtasker.com'],['Sidekicker','sidekicker.com']],
  NZ:[['Student Job Search','sjs.co.nz'],['Trade Me Jobs','trademe.co.nz/jobs']]
};
const CASUAL_GLOBAL_SITES = [['Indeed','indeed.com'],['Jooble','jooble.org'],['Glovo','glovoapp.com'],['Bolt','bolt.eu'],['Uber','uber.com']];
function casualDiscovery(country, queryText) {
  const wrap=h('section',{class:'casual-discovery panel',style:'margin:18px 0;padding:18px'});
  wrap.append(h('span',{class:'eyebrow'},'CASUAL WORK DISCOVERY'));
  wrap.append(h('h3',{},'Explore small jobs and flexible shifts'));
  wrap.append(h('p',{},'Choose a type of work to search public listings for your selected country and town. These are discovery searches, not confirmed vacancies.'));
  const groups=h('div',{class:'casual-task-groups'});
  for(const [group,tasks] of Object.entries(CASUAL_TASKS)){
    const section=h('div',{class:'casual-task-group'},h('h4',{},group));
    section.append(h('div',{class:'row'},tasks.map(task=>h('a',{class:'chip',href:'https://www.google.com/search?q='+encodeURIComponent(task+' casual jobs '+[state.location,state.region,country].filter(Boolean).join(' ')),target:'_blank',rel:'noopener noreferrer'},task))));
    groups.append(section);
  }
  wrap.append(groups);
  const countrySites=CASUAL_SITES[country]||[];
  const siteList=[...countrySites,...CASUAL_GLOBAL_SITES];
  const siteSection=h('div',{class:'casual-site-list'},h('h4',{},'Job sites and local marketplaces'));
  siteSection.append(h('p',{},'Availability and worker eligibility vary by platform and location. Check each listing and employer before applying.'));
  siteSection.append(h('div',{class:'row'},siteList.map(([name,domain])=>h('a',{class:'btn small ghost',href:'https://'+domain,target:'_blank',rel:'noopener noreferrer'},name+' ↗'))));
  wrap.append(siteSection);
  if(country==='CA')wrap.append(h('p',{},h('a',{href:'https://www.jobbank.gc.ca/findajob/foreign-candidates',target:'_blank',rel:'noopener noreferrer'},'Canada Job Bank: jobs for foreign candidates ↗'),' · ',h('a',{href:'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html',target:'_blank',rel:'noopener noreferrer'},'Work permit guidance ↗')));
  if(country==='US')wrap.append(h('p',{},h('a',{href:'https://seasonaljobs.dol.gov/',target:'_blank',rel:'noopener noreferrer'},'Official US seasonal jobs ↗'),' · ',h('a',{href:'https://www.uscis.gov/working-in-the-united-states/temporary-workers',target:'_blank',rel:'noopener noreferrer'},'Temporary worker visa guidance ↗')));
  if(country==='AE'||country==='QA'||country==='LU')wrap.append(h('p',{},'For overseas work, confirm the employer, written offer, work authorisation and recruitment rules with the official government authority before travelling.'));
  return wrap;
}

function boardLinks() {
  const country = [state.region,state.location].filter(Boolean).join(', ') || meta?.countries?.[state.country] || '';
  const code = state.country || '';
  const sectorTerms = state.q || CATEGORY_TERMS[state.category] || '';
  const qualificationTerms = QUALIFICATION_TERMS[state.qualification] || '';
  const kindTerms = state.kind === 'casual'
    ? 'casual part-time temporary seasonal daily paid day labour harvest farm picking cleaning construction delivery hospitality'
    : state.kind === 'online' ? 'remote online work from home freelance'
    : state.kind === 'internship' ? 'internship attachment trainee graduate' : '';
  const queryText = [sectorTerms, kindTerms, qualificationTerms, country].filter(Boolean).join(' ').trim() || 'jobs vacancies opportunities';
  const google = terms => 'https://www.google.com/search?q=' + encodeURIComponent(terms);
  const site = domain => google(queryText + ' jobs site:' + domain.trim());
  const links = [
    ['Google Jobs and employer career pages', google(queryText + ' jobs careers vacancy apply')],
    ['Indeed', 'https://www.indeed.com/jobs?q=' + encodeURIComponent(queryText) + '&l=' + encodeURIComponent(country)],
    ['LinkedIn Jobs', 'https://www.linkedin.com/jobs/search/?keywords=' + encodeURIComponent(queryText) + '&location=' + encodeURIComponent(country)],
    ['Jooble', 'https://'+(code==='KE'?'ke':code==='NG'?'ng':code==='ZA'?'za':code==='GH'?'gh':'www')+'.jooble.org/SearchResult?rgns='+encodeURIComponent(country)+'&ukw='+encodeURIComponent(queryText)],
    ['Talent.com', 'https://www.talent.com/jobs?k='+encodeURIComponent(queryText)+'&l='+encodeURIComponent(country)],
    ['Casual, daily-paid and seasonal work', google('casual daily paid seasonal temporary jobs '+queryText)],
    ['Farm, harvest and agriculture jobs', google('farm worker harvest picker agricultural jobs '+queryText)],
    ['Remote and freelance work', google('remote freelance work from home '+queryText)],
    ['Humanitarian and development jobs', google('NGO humanitarian development jobs '+queryText)],
    ['Official employer career websites', google(queryText+' '+country+' official careers vacancies jobs')]
  ];
  if (code === 'KE') {
    links.push(['Kenya Labour Market System — live vacancy intelligence', 'https://www.labourmarket.go.ke/vacancies_intelligence/']);
    links.push(['National Employment Authority — jobs and registered recruiters', 'https://neaims.go.ke/']);
    if (state.category === 'agri') links.push(['Farmers Trend — agriculture jobs', 'https://farmerstrend.co.ke/jobs/'], ['AGRA — agriculture opportunities', 'https://agra.org/opportunities/'], ['Cereal Growers Association — careers', 'https://cga.co.ke/careers/']);
    if (state.category === 'finance') links.push(['Government Advertising Agency — finance and public-sector adverts', google('finance accountant banking microfinance jobs Kenya site:gaa.go.ke/job-adverts')], ['Microfinance and SACCO careers', google('microfinance SACCO careers vacancies Kenya official')]);
    if (state.category === 'business') links.push(['Business, administration and management vacancies', google('business administration operations management jobs Kenya official careers')]);
    if (state.kind === 'casual') links.push(['KLMIS — informal-sector work and skills', 'https://www.labourmarket.go.ke/informal-sector-skills/']);
  }
  if (code === 'GH') {
    links.push(['Ghana Labour Market Information System — job vacancies', 'https://www.glmis.gov.gh/jobs/joblistings']);
    if (state.category === 'agri') links.push(['AgroCenta — careers', 'https://agrocenta.com/careers.html'], ['Farmhouse Organic — careers', 'https://fhorganic.com/careers']);
  }
  if (code === 'NG') {
    if (state.category === 'agri') links.push(['Jobberman Nigeria — farming and agriculture', 'https://www.jobberman.com/jobs/farming-agriculture']);
    if (state.category === 'finance') links.push(['Jobberman Nigeria — banking, finance and insurance', 'https://www.jobberman.com/jobs/banking-finance-insurance']);
    if (state.category === 'business') links.push(['Business development and administration vacancies', google('business management administration jobs Nigeria site:jobberman.com')]);
  }
  if(code==='CA')links.push(
    ['Canada — foreign-candidate vacancies (official Job Bank)','https://www.jobbank.gc.ca/findajob/foreign-candidates'],
    ['Canada — temporary foreign-worker vacancies (official Job Bank)','https://www.jobbank.gc.ca/temporary-foreign-workers'],
    ['Canada — work permits (IRCC)','https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html']
  );
  if(code==='US')links.push(
    ['USA — official H-2A/H-2B seasonal job listings','https://seasonaljobs.dol.gov/'],
    ['USA — H-2A agricultural worker visa guidance','https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-2a-temporary-agricultural-workers'],
    ['USA — H-2B temporary non-agricultural worker guidance','https://www.dol.gov/agencies/whd/immigration/h2b']
  );
  if(code==='AE')links.push(
    ['UAE — verify job offer and avoid visa fraud','https://u.ae/en/information-and-services/visa-and-emirates-id/Visa-information/tips-to-avoid-labour-and-visa-fraud'],
    ['UAE — MOHRE overseas work-permit requirements','https://www.mohre.gov.ae/en/services/recruiting-a-worker-from-overseas-2022']
  );
  if(code==='QA')links.push(
    ['Qatar — working and residence-permit guidance','https://hukoomi.gov.qa/en/articles/working-in-qatar'],
    ['Qatar — official work-visa sponsorship information','https://portal.moi.gov.qa/']
  );
  if(code==='LU')links.push(
    ['Luxembourg — international job board','https://workinluxembourg.com/get-started/job-search'],
    ['Luxembourg — third-country worker recruitment rules','https://adem.public.lu/en/employeurs/recruter/recruter-international/Embauche-ressortissant-pays-tiers.html']
  );
  for(const [name,domain] of (COUNTRY_BOARDS[code]||[])) links.push([name,site(domain)]);
  if(code==='KE')links.push(['Verify a recruitment agency — NEA official register','https://neaims.go.ke/EmploymentAgencyList.aspx']);
  for(const [name,domain] of [['ReliefWeb','reliefweb.int'],['UN Careers','careers.un.org'],['Impactpool','impactpool.org']]) links.push([name,site(domain)]);
  const boardContent=[
    h('h3', {}, searchCopy('more')),
    h('p', {}, searchCopy('intro'))
  ];
  if(state.kind==='casual') boardContent.push(casualDiscovery(code,queryText));
  boardContent.push(h('div', { class: 'row' }, links.map(([name, url]) =>
      h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))));
  $('#boards').replaceChildren(...boardContent);
}
function drawKinds(counts = {}) {
  $('#kinds').replaceChildren(...Object.keys(KIND).map((k) =>
    h('button', {
      type: 'button', 'aria-pressed': state.kind === k ? 'true' : 'false',
      onclick: () => { state.kind = state.kind === k ? '' : k; state.page = ''; run(); },
    }, t(({regular:'kindRegular',casual:'kindCasual',online:'kindOnline',internship:'kindInternship'})[k],KIND[k].label), h('small', {}, counts[k] ?? ''))));
}

function drawPager(data) {
  const go = (p) => { state.page = String(p); run(true); };
  const size = Number(state.pageSize || 20);
  const start = data.total ? (data.page - 1) * size + 1 : 0;
  const end = Math.min(data.total, data.page * size);
  let first = Math.max(1, data.page - 2), last = Math.min(data.pages, first + 4);
  first = Math.max(1, last - 4);
  for (const id of ['pagerTop', 'pager']) {
    const target = $('#' + id);
    if (!target) continue;
    const summary = h('span', { class: 'nh-page-summary' },
      data.total ? `Showing ${start}–${end} of ${data.total} opportunities` : 'No matching vacancies in connected feeds');
    const controls = [
      h('button', { class: 'btn ghost small', type: 'button', disabled: data.page <= 1, onclick: () => go(data.page - 1) }, '← Previous')
    ];
    for (let p = first; p <= last; p++) controls.push(h('button', {
      class: 'btn small nh-page-number' + (p === data.page ? ' is-current' : ''),
      type: 'button', disabled: p === data.page, 'aria-current': p === data.page ? 'page' : null,
      'aria-label': `Page ${p}`, onclick: () => go(p)
    }, String(p)));
    controls.push(h('button', { class: 'btn ghost small', type: 'button', disabled: data.page >= data.pages, onclick: () => go(data.page + 1) }, 'Next →'));
    target.replaceChildren(summary, h('div', { class: 'nh-page-controls' }, ...controls));
  }
}

async function run(scroll) {
  const id = ++reqId;
  syncUrl();
  boardLinks();
  $('#results').replaceChildren(h('div', { class: 'skel' }), h('div', { class: 'skel' }), h('div', { class: 'skel' }));
  $('#pager').replaceChildren();
  const p = new URLSearchParams();
  // Keep pagination and work-type filters in every API request. Without these, the UI
  // changed the page label but the server always returned page 1 (and mixed work types).
  for (const k of [...fields, 'kind', 'page', 'pageSize']) if (k !== 'location' && state[k]) p.set(k, state[k]);
  if (state.qualification) { p.set('qualification', state.qualification); p.set('q', [state.q || '', QUALIFICATION_TERMS[state.qualification] || ''].filter(Boolean).join(' ')); }
  const chosenLocation=[state.region,state.location].filter(Boolean).join(', ');
  if(chosenLocation)p.set('location',chosenLocation);
  try {
    const data = await api(`/api/search?${p}`);
    if (id !== reqId) return; // a newer search replaced this one
    // When broad connected feeds have no matches, check verified public employer ATS boards
    // before telling visitors that no opportunities were found.
    let employerFallback = [];
    if (!data.jobs.length && Number(data.total) === 0) {
      try {
        const directory = await api(`/api/employer-vacancies?country=${encodeURIComponent(state.country || '')}`);
        const queryTerms = [state.q || '', CATEGORY_TERMS[state.category] || ''].join(' ').toLowerCase().split(/\\s+/).filter(Boolean);
        employerFallback = (directory.jobs || []).filter(job => {
          const hay = [job.title, job.employer, job.location, job.department, job.summary].join(' ').toLowerCase();
          const matchesQuery = !state.q || state.q.toLowerCase().split(/\\s+/).filter(Boolean).every(term => hay.includes(term));
          const matchesSector = !state.category || queryTerms.some(term => hay.includes(term));
          const matchesKind = !state.kind || (state.kind === 'internship' ? /intern|attach|trainee|graduate/i.test(hay) : state.kind === 'online' ? job.remote : state.kind === 'casual' ? /casual|temporary|seasonal|contract/i.test(hay) : !job.remote);
          return matchesQuery && matchesSector && matchesKind;
        });
      } catch { /* Keep the connected-feed result and its external discovery links. */ }
    }
    drawKinds(data.facets.kind);
    const where = state.location || meta?.countries?.[state.country];
    const shownTotal = data.total || employerFallback.length;
    $('#count').textContent = `${shownTotal} ${shownTotal === 1 ? 'job' : 'jobs'}${state.q ? ` for “${state.q}”` : ''}${where ? ` in ${where}` : ''}${employerFallback.length ? ' · official employer boards included' : ''}`;
    const failed = data.providers.filter((s) => !s.ok).length;
    const used = data.providers.filter((s) => s.ok && !s.skipped).length;
    $('#status').textContent = `${used} ${searchCopy('status')}${failed ? ` · ${failed} ${t('feedsUnavailable')}` : ''}`;
    const employerCards = employerFallback.map(job => h('a', { class: 'job', href: job.url, target: '_blank', rel: 'noopener noreferrer' },
      h('div', { class: 'chips' }, h('span', { class: 'chip' }, 'Official employer vacancy'), h('span', { class: 'chip src' }, job.source || 'Employer career board')),
      h('div', { class: 'job-source-content' }, h('h3', {}, job.title), h('div', { class: 'meta' }, [job.employer, job.location].filter(Boolean).join(' · ')), job.summary ? h('div', { class: 'sum' }, job.summary) : null),
      h('div', { class: 'foot' }, h('span', {}, 'Apply on employer website ↗'), h('span', {}, job.posted ? new Date(job.posted).toLocaleDateString() : 'Current listing'))));
    $('#results').replaceChildren(...(data.jobs.length ? data.jobs.map((j) => jobCard(j, meta)) : employerCards.length ? employerCards : [
      h('div', { class: 'empty' }, h('h3', {}, 'No matching live vacancy found yet'),
        h('p', {}, 'We checked connected job feeds and identified employer career boards. Try a broader job title, or explore the verified employer and job-board links below.'),
        h('p', { style: 'margin-top:14px' }, h('a', { class: 'btn small', href: '/employers.html' }, 'Browse employers'), ' ', h('a', { class: 'btn small ghost', href: '/local-work.html' }, 'Explore local work')))]));
    drawPager({ ...data, total: employerFallback.length || data.total, pages: Math.max(1, Math.ceil((employerFallback.length || data.total) / Number(state.pageSize || 20))) });
    if (scroll) window.scrollTo({ top: Math.max(0, $('#results').getBoundingClientRect().top + window.scrollY - 110), behavior: 'smooth' });
  } catch (e) {
    if (id !== reqId) return;
    $('#count').textContent = t('jobLoadError');
    $('#results').replaceChildren(h('div', { class: 'empty' }, h('h3', {}, t('jobLoadError')), h('p', {}, t('tryConnection'))));
  }
}

window.addEventListener('nh-language-change',()=>{drawKinds();if(meta){refreshSearchOptions();refreshRegions();boardLinks();run();}});

(async () => {
  try { meta = await api('/api/meta'); } catch { meta = { categories: {}, countries: {} }; }
  refreshSearchOptions();
  for (const k of fields) $(`#${k}`).value = state[k] || '';
  refreshRegions();
  const pageSize=$('#pageSize');if(pageSize){pageSize.value=state.pageSize||'20';state.pageSize=pageSize.value;pageSize.addEventListener('change',()=>{state.pageSize=pageSize.value;state.page='1';run(true);});}
  $('#qualification').value=state.qualification||'';
  $('#qualification').addEventListener('change',(e)=>{state.qualification=e.target.value;state.page='';run(true);});
  for (const k of fields) {
    $(`#${k}`).addEventListener('input', (e) => {
      state[k] = e.target.value.trim(); state.page = '';
      if(k==='country'){state.region='';refreshRegions();}
      clearTimeout(timer);
      timer = setTimeout(run, e.target.tagName === 'SELECT' ? 0 : 450);
    });
  }
  $('#region').value=state.region||'';
  $('#region').addEventListener('input',(e)=>{state.region=e.target.value.trim();state.page='';clearTimeout(timer);timer=setTimeout(run,450);});
  $('#filters').addEventListener('submit', (e) => { e.preventDefault(); run(); });
  $('#filters').addEventListener('reset', (e) => {
    e.preventDefault();
    for (const key of ['q','location','category','region','qualification','kind','page']) state[key] = '';
    state.country = 'KE'; state.pageSize = '20';
    for (const key of ['q','location','category','qualification']) { const el=$('#'+key); if(el) el.value=''; }
    $('#country').value='KE'; $('#region').value=''; $('#region').disabled=false;
    $('#pageSize').value='20'; $('#filtersBox').open=false;
    run(true);
  });
  drawKinds();
  run();
})();
