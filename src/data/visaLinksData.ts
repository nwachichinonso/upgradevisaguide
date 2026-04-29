import { VisaLink } from '../types';

export const initialVisaLinks: Omit<VisaLink, 'id'>[] = [
  {
    country_name: 'United States',
    country_code: 'US',
    visa_type: 'B1/B2, F1, H1B',
    application_link: 'https://ceac.state.gov/GenNIV/Default.aspx',
    official_website: 'https://travel.state.gov/content/travel/en/us-visas.html',
    region: 'North America',
    last_updated: Date.now()
  },
  {
    country_name: 'United Kingdom',
    country_code: 'GB',
    visa_type: 'Standard Visitor, Student, Skilled Worker',
    application_link: 'https://www.gov.uk/apply-to-come-to-the-uk',
    official_website: 'https://www.gov.uk/browse/visas-immigration',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Canada',
    country_code: 'CA',
    visa_type: 'Visitor, Study, Work, PR',
    application_link: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/account.html',
    official_website: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visas.html',
    region: 'North America',
    last_updated: Date.now()
  },
  {
    country_name: 'Australia',
    country_code: 'AU',
    visa_type: 'Visitor, Student, Skilled',
    application_link: 'https://online.immi.gov.au/lusc/login',
    official_website: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-finder',
    region: 'Oceania',
    last_updated: Date.now()
  },
  {
    country_name: 'Germany',
    country_code: 'DE',
    visa_type: 'Schengen, National, Opportunity Card',
    application_link: 'https://videx.diplo.de/videx/desktop/index.html',
    official_website: 'https://www.auswaertiges-amt.de/en/visa-service',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'France',
    country_code: 'FR',
    visa_type: 'Schengen, Long-stay',
    application_link: 'https://france-visas.gouv.fr/en/web/france-visas/ma-demande-en-ligne',
    official_website: 'https://france-visas.gouv.fr/en/web/france-visas/',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Japan',
    country_code: 'JP',
    visa_type: 'Short-term, Work, Student',
    application_link: 'https://www.evisa.mofa.go.jp/',
    official_website: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Singapore',
    country_code: 'SG',
    visa_type: 'Entry Visa, Employment Pass',
    application_link: 'https://eservices.ica.gov.sg/save/index.xhtml',
    official_website: 'https://www.ica.gov.sg/enter-transit-depart/entering-singapore/visa_requirements',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'United Arab Emirates',
    country_code: 'AE',
    visa_type: 'Tourist, Golden Visa, Work',
    application_link: 'https://smart.gdrfad.gov.ae/HomePage.aspx',
    official_website: 'https://u.ae/en/information-and-services/visa-and-emirates-id',
    region: 'Middle East',
    last_updated: Date.now()
  },
  {
    country_name: 'Turkey',
    country_code: 'TR',
    visa_type: 'e-Visa, Sticker Visa',
    application_link: 'https://www.evisa.gov.tr/en/',
    official_website: 'https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa',
    region: 'Europe/Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'India',
    country_code: 'IN',
    visa_type: 'e-Visa, Regular Visa',
    application_link: 'https://indianvisaonline.gov.in/evisa/tvoa.html',
    official_website: 'https://indianvisaonline.gov.in/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'China',
    country_code: 'CN',
    visa_type: 'L, M, Z, X Visas',
    application_link: 'https://www.visaforchina.cn/',
    official_website: 'http://www.china-embassy.org/eng/visas/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'New Zealand',
    country_code: 'NZ',
    visa_type: 'NZeTA, Visitor, Work',
    application_link: 'https://www.immigration.govt.nz/new-zealand-visas/apply-for-a-visa',
    official_website: 'https://www.immigration.govt.nz/new-zealand-visas',
    region: 'Oceania',
    last_updated: Date.now()
  },
  {
    country_name: 'Ireland',
    country_code: 'IE',
    visa_type: 'Short Stay, Long Stay',
    application_link: 'https://www.visas.inis.gov.ie/avats/advisory.aspx',
    official_website: 'https://www.irishimmigration.ie/',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Portugal',
    country_code: 'PT',
    visa_type: 'Schengen, D7, Digital Nomad',
    application_link: 'https://pedidodevistos.mne.pt/VistosOnline/',
    official_website: 'https://vistos.mne.gov.pt/en/',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Spain',
    country_code: 'ES',
    visa_type: 'Schengen, Non-Lucrative, Digital Nomad',
    application_link: 'https://sutramiteconsular.maec.es/',
    official_website: 'https://www.exteriores.gob.es/en/ServiciosAlCiudadano/Paginas/Visados-Extranjeros.aspx',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Italy',
    country_code: 'IT',
    visa_type: 'Schengen, National',
    application_link: 'https://vistoperitalia.esteri.it/home/en',
    official_website: 'https://www.esteri.it/en/servizi-consolari-e-visti/ingressosoggiornoinitalia/visto/',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Netherlands',
    country_code: 'NL',
    visa_type: 'Schengen, MVV',
    application_link: 'https://www.netherlandsworldwide.nl/visa-the-netherlands/schengen-visa',
    official_website: 'https://www.netherlandsworldwide.nl/visa-the-netherlands',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Switzerland',
    country_code: 'CH',
    visa_type: 'Schengen, National',
    application_link: 'https://www.swiss-visa.ch/',
    official_website: 'https://www.sem.admin.ch/sem/en/home/themen/einreise/visumantrag.html',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'South Africa',
    country_code: 'ZA',
    visa_type: 'Visitor, Critical Skills, Study',
    application_link: 'https://www.vfsglobal.com/dha/southafrica/',
    official_website: 'http://www.dha.gov.za/index.php/immigration-services/types-of-visas',
    region: 'Africa',
    last_updated: Date.now()
  },
  {
    country_name: 'Brazil',
    country_code: 'BR',
    visa_type: 'Visit, Work, VITEM',
    application_link: 'https://formulario-mre.serpro.gov.br/',
    official_website: 'https://www.gov.br/mre/pt-br/assuntos/portal-consular/vistos/informacoes-gerais',
    region: 'South America',
    last_updated: Date.now()
  },
  {
    country_name: 'South Korea',
    country_code: 'KR',
    visa_type: 'K-ETA, C-3, D-2, E-7',
    application_link: 'https://www.k-eta.go.kr/portal/apply/index.do',
    official_website: 'https://www.visa.go.kr/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Thailand',
    country_code: 'TH',
    visa_type: 'Tourist, Non-Immigrant, LTR',
    application_link: 'https://www.thaievisa.go.th/',
    official_website: 'https://consular.mfa.go.th/main/en/services/12307-Visa-Information.html',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Malaysia',
    country_code: 'MY',
    visa_type: 'eNTRI, eVISA, Professional Pass',
    application_link: 'https://malaysiavisa.imi.gov.my/evisa/evisa.jsp',
    official_website: 'https://www.imi.gov.my/index.php/en/main-services/visa/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Vietnam',
    country_code: 'VN',
    visa_type: 'e-Visa, Tourist, Business',
    application_link: 'https://evisa.xuatnhapcanh.gov.vn/',
    official_website: 'https://lanhsuvietnam.gov.vn/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Mexico',
    country_code: 'MX',
    visa_type: 'Tourist, Temporary Resident',
    application_link: 'https://citas.sre.gob.mx/',
    official_website: 'https://www.gob.mx/sre/acciones-y-programas/visas-para-extranjeros',
    region: 'North America',
    last_updated: Date.now()
  },
  {
    country_name: 'Egypt',
    country_code: 'EG',
    visa_type: 'e-Visa, Tourist',
    application_link: 'https://www.visa2egypt.gov.eg/',
    official_website: 'https://www.mfa.gov.eg/',
    region: 'Africa',
    last_updated: Date.now()
  },
  {
    country_name: 'Saudi Arabia',
    country_code: 'SA',
    visa_type: 'e-Visa, Umrah, Business',
    application_link: 'https://visa.visitsaudi.com/',
    official_website: 'https://www.mofa.gov.sa/en/Pages/default.aspx',
    region: 'Middle East',
    last_updated: Date.now()
  },
  {
    country_name: 'Qatar',
    country_code: 'QA',
    visa_type: 'Hayya, Tourist, Work',
    application_link: 'https://www.hayya.qa/',
    official_website: 'https://portal.moi.gov.qa/site/english/index.html',
    region: 'Middle East',
    last_updated: Date.now()
  },
  {
    country_name: 'Israel',
    country_code: 'IL',
    visa_type: 'B/2 Visitor, A/2 Student',
    application_link: 'https://archive.mfa.gov.il/MFA/ConsularServices/Pages/Visas.aspx',
    official_website: 'https://www.gov.il/en/departments/topics/visa_to_israel',
    region: 'Middle East',
    last_updated: Date.now()
  },
  {
    country_name: 'Russia',
    country_code: 'RU',
    visa_type: 'e-Visa, Tourist, Business',
    application_link: 'https://evisa.kdmid.ru/',
    official_website: 'https://www.mid.ru/en/foreign_policy/visa_and_consular_services/',
    region: 'Europe/Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Poland',
    country_code: 'PL',
    visa_type: 'Schengen, National',
    application_link: 'https://secure.e-konsulat.gov.pl/',
    official_website: 'https://www.gov.pl/web/diplomacy/visas',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Greece',
    country_code: 'GR',
    visa_type: 'Schengen, Golden Visa',
    application_link: 'https://mfa.gr/en/visas/',
    official_website: 'https://www.mfa.gr/en/visas/visa-types/schengen-visas.html',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Sweden',
    country_code: 'SE',
    visa_type: 'Schengen, Work, Study',
    application_link: 'https://www.migrationsverket.se/English/Private-individuals/Visiting-Sweden/Apply-for-a-visa.html',
    official_website: 'https://www.migrationsverket.se/English/Startpage.html',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Norway',
    country_code: 'NO',
    visa_type: 'Schengen, Residence Permit',
    application_link: 'https://selfservice.udi.no/',
    official_website: 'https://www.udi.no/en/',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Denmark',
    country_code: 'DK',
    visa_type: 'Schengen, Residence Permit',
    application_link: 'https://www.nyidanmark.dk/en-GB/You-want-to-apply',
    official_website: 'https://www.nyidanmark.dk/en-GB',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Finland',
    country_code: 'FI',
    visa_type: 'Schengen, Residence Permit',
    application_link: 'https://enterfinland.fi/browse',
    official_website: 'https://um.fi/visa-to-visit-finland',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Austria',
    country_code: 'AT',
    visa_type: 'Schengen, Red-White-Red Card',
    application_link: 'https://www.migration.gv.at/en/types-of-immigration/permanent-immigration/',
    official_website: 'https://www.bmeia.gv.at/en/travel-stay/entry-and-residence-in-austria/visa/',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Belgium',
    country_code: 'BE',
    visa_type: 'Schengen, National',
    application_link: 'https://visaonweb.diplomatie.be/',
    official_website: 'https://diplomatie.belgium.be/en/services/travel_to_belgium/visa_for_belgium',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Czech Republic',
    country_code: 'CZ',
    visa_type: 'Schengen, Employee Card',
    application_link: 'https://www.mzv.cz/jnp/en/information_for_aliens/index.html',
    official_website: 'https://www.mzv.cz/jnp/en/information_for_aliens/visa_form/index.html',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Hungary',
    country_code: 'HU',
    visa_type: 'Schengen, Residence Permit',
    application_link: 'http://www.bmbah.hu/index.php?lang=en',
    official_website: 'https://konzuliszolgalat.kormany.hu/en',
    region: 'Europe',
    last_updated: Date.now()
  },
  {
    country_name: 'Argentina',
    country_code: 'AR',
    visa_type: 'Tourist, Digital Nomad',
    application_link: 'https://www.migraciones.gov.ar/ave/index.htm',
    official_website: 'https://www.cancilleria.gob.ar/en/services/visas',
    region: 'South America',
    last_updated: Date.now()
  },
  {
    country_name: 'Chile',
    country_code: 'CL',
    visa_type: 'Tourist, Resident',
    application_link: 'https://tramites.extranjeria.gob.cl/',
    official_website: 'https://serviciomigraciones.cl/',
    region: 'South America',
    last_updated: Date.now()
  },
  {
    country_name: 'Colombia',
    country_code: 'CO',
    visa_type: 'Visitor, Migrant, Resident',
    application_link: 'https://tramitesmre.cancilleria.gov.co/tramites/enlinea/solicitarVisa.xhtml',
    official_website: 'https://www.cancilleria.gov.co/tramites_servicios/visa',
    region: 'South America',
    last_updated: Date.now()
  },
  {
    country_name: 'Peru',
    country_code: 'PE',
    visa_type: 'Tourist, Business',
    application_link: 'https://www.gob.pe/institucion/rree/campa%C3%B1as/471-visas-para-extranjeros',
    official_website: 'http://www.consulado.pe/paginas/Inicio.aspx',
    region: 'South America',
    last_updated: Date.now()
  },
  {
    country_name: 'Philippines',
    country_code: 'PH',
    visa_type: '9(a) Tourist, 9(g) Work',
    application_link: 'https://www.visa.gov.ph/',
    official_website: 'https://immigration.gov.ph/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Indonesia',
    country_code: 'ID',
    visa_type: 'e-VOA, KITAS',
    application_link: 'https://molina.imigrasi.go.id/',
    official_website: 'https://www.imigrasi.go.id/en/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Pakistan',
    country_code: 'PK',
    visa_type: 'e-Visa, Tourist, Business',
    application_link: 'https://visa.nadra.gov.pk/',
    official_website: 'https://visa.nadra.gov.pk/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Bangladesh',
    country_code: 'BD',
    visa_type: 'Tourist, Business',
    application_link: 'https://www.visa.gov.bd/',
    official_website: 'https://immi.gov.bd/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Sri Lanka',
    country_code: 'LK',
    visa_type: 'ETA, Tourist',
    application_link: 'https://eta.gov.lk/slvisa/',
    official_website: 'http://www.immigration.gov.lk/',
    region: 'Asia',
    last_updated: Date.now()
  },
  {
    country_name: 'Kenya',
    country_code: 'KE',
    visa_type: 'e-Visa, ETA',
    application_link: 'https://www.etakenya.go.ke/en',
    official_website: 'https://www.immigration.go.ke/',
    region: 'Africa',
    last_updated: Date.now()
  },
  {
    country_name: 'Nigeria',
    country_code: 'NG',
    visa_type: 'Tourist, Business, STR',
    application_link: 'https://portal.immigration.gov.ng/',
    official_website: 'https://immigration.gov.ng/',
    region: 'Africa',
    last_updated: Date.now()
  },
  {
    country_name: 'Ghana',
    country_code: 'GH',
    visa_type: 'Tourist, Business',
    application_link: 'https://www.ghanaembassydc.org/visa',
    official_website: 'https://www.gis.gov.gh/',
    region: 'Africa',
    last_updated: Date.now()
  },
  {
    country_name: 'Morocco',
    country_code: 'MA',
    visa_type: 'e-Visa, Tourist',
    application_link: 'https://www.acces-maroc.ma/',
    official_website: 'https://www.consulat.ma/en',
    region: 'Africa',
    last_updated: Date.now()
  }
];
