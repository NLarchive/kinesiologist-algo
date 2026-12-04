// core.evidence — Ring 0 (core/domain). Zero imports.
// The bibliography registry. Every algorithm in this project cites references by id.
// Format: Vancouver (ICMJE / NLM). Hierarchy: international GRADE/AGREE guidelines and Cochrane are
// primary; national (MINSAL) documents are kept as local comparators only. Each entry records the evidence type so the UI can
// show the strength of the source next to every recommendation.

export const EVIDENCE_TYPES = Object.freeze({
  'guideline-national': 'Guía/orientación técnica nacional (Chile)',
  'guideline-international': 'Guía de práctica clínica internacional',
  'systematic-review': 'Revisión sistemática / Cochrane',
  'rct': 'Ensayo clínico aleatorizado',
  'validation-study': 'Estudio de validación de instrumento',
  'clinical-method': 'Descripción original de método clínico',
  'observational': 'Estudio observacional',
  'narrative-review': 'Revisión narrativa',
  'medical-textbook': 'Texto médico académico',
  'university-course': 'Material docente oficial universitario',
  'regulation': 'Norma o reglamento oficial (Chile)',
  'standard': 'Estándar de información / clasificación oficial'
});

export const REFERENCES = Object.freeze([
  { id: 'WHO-POCKET-2013', type: 'guideline-international', authors: ['World Health Organization'], corporate: true,
    title: 'Pocket Book of Hospital Care for Children', container: 'Geneva: World Health Organization', edition: '2', year: 2013, url: 'https://www.ncbi.nlm.nih.gov/books/NBK154447/' },
  { id: 'OPEN-RN-SKILLS', type: 'medical-textbook', authors: ['Ernstmeyer K', 'Christman E'],
    title: 'Nursing Skills', container: 'Chippewa Valley Technical College / Open RN', edition: '2', year: 2023, url: 'https://www.ncbi.nlm.nih.gov/books/NBK596716/' },
  { id: 'NICE-NG143', type: 'guideline-international', authors: ['National Institute for Health and Care Excellence'], corporate: true,
    title: 'Fever in under 5s: assessment and initial management', container: 'NICE guideline NG143', year: 2021, url: 'https://www.nice.org.uk/guidance/ng143/chapter/recommendations' },
  {
    id: 'CHQ-NHF-2025',
    type: 'guideline-international',
    authors: ["Children's Health Queensland Hospital and Health Service"],
    corporate: true,
    title: 'Nasal High Flow Therapy',
    container: "Children's Health Queensland, CHQ-GDL-70025",
    edition: '7.0',
    year: 2025,
    url: 'https://www.childrens.health.qld.gov.au/__data/assets/pdf_file/0016/180214/gdl-70025.pdf'
  },
  {
    id: 'CASTRO-RODRIGUEZ-2014',
    type: 'rct',
    authors: ['Castro-Rodriguez JA', 'Silva R', 'Tapia P', 'Salinas P', 'Tellez A', 'Leisewitz T', 'Sanchez I'],
    title: 'Chest physiotherapy is not clinically indicated for infants receiving outpatient care for acute wheezing episodes',
    journal: 'Acta Paediatr',
    year: 2014,
    volume: '103',
    issue: '5',
    pages: '518-23',
    doi: '10.1111/apa.12578'
  },
  {
    id: 'COCHRANE-IPRA-2013',
    type: 'systematic-review',
    authors: ['Griffiths B', 'Ducharme FM'],
    title: 'Combined inhaled anticholinergics and short-acting beta2-agonists for initial treatment of acute asthma in children',
    journal: 'Cochrane Database Syst Rev',
    year: 2013,
    issue: '8',
    pages: 'CD000060',
    doi: '10.1002/14651858.CD000060.pub2'
  },
  {
    id: 'AMBROZEJ-2024',
    type: 'systematic-review',
    authors: ['Ambrożej D', 'Adamiec A', 'Forno E', 'Orzołek I', 'Feleszko W', 'Castro-Rodriguez JA'],
    title: 'Intravenous magnesium sulfate for asthma exacerbations in children: systematic review with meta-analysis',
    journal: 'Paediatr Respir Rev',
    year: 2024,
    volume: '52',
    pages: '23-30',
    doi: '10.1016/j.prrv.2024.01.003'
  },
  {
    id: 'GINA-2026',
    type: 'guideline-international',
    authors: ['Global Initiative for Asthma'],
    title: 'Global Strategy for Asthma Management and Prevention',
    edition: '2026 update',
    container: 'Global Initiative for Asthma',
    year: 2026,
    url: 'https://ginasthma.org/wp-content/uploads/2026/05/GINA-2026-Strategy-Report-WMS.pdf',
    note: 'Cotejo documental de la vía de sibilancias. Los boxes 12-5 y 12-7 distinguen atención primaria y atención aguda.'
  },
  {
    id: 'GINA-2025-NOV',
    type: 'guideline-international',
    authors: ['Global Initiative for Asthma'],
    title: 'Global Strategy for Asthma Management and Prevention',
    edition: 'November 2025 correction',
    container: 'Global Initiative for Asthma',
    year: 2025,
    month: 'nov',
    url: 'https://ginasthma.org/wp-content/uploads/2025/11/GINA-2025-Update-25_11_08-WMS.pdf',
    note: 'Edición corregida de GINA 2025 para cotejar el tratamiento pediátrico de la exacerbación.'
  },
  {
    id: 'CPS-ASTHMA-2021',
    type: 'guideline-international',
    authors: ['Trottier ED', 'Chan K', 'Allain D', 'Chauvin-Kimoff L'],
    title: 'Managing an acute asthma exacerbation in children',
    container: 'Ottawa: Canadian Paediatric Society',
    year: 2021,
    url: 'https://cps.ca/en/documents/position/managing-an-acute-asthma-exacerbation',
    note: 'Declaración de la Sociedad Canadiense de Pediatría para el servicio de urgencia; se conserva el alcance de cada comparación.'
  },
  {
    id: 'DUCHARME-2008',
    type: 'validation-study',
    authors: ['Ducharme FM', 'Chalut D', 'Plotnick L', 'Savdie C', 'Kudirka D', 'Zhang X', 'et al'],
    title: 'The Pediatric Respiratory Assessment Measure: a valid clinical score for assessing acute asthma severity from toddlers to teenagers',
    journal: 'J Pediatr',
    year: 2008,
    volume: '152',
    issue: '4',
    pages: '476-480.e1',
    doi: '10.1016/j.jpeds.2007.08.034'
  },
  {
    id: 'WHO-BQL-2026',
    type: 'guideline-international',
    authors: ['World Health Organization'],
    title: 'WHO consolidated guidelines for the management of common childhood illness: management of asthma in children and adolescents and bronchiolitis in infants and young children',
    container: 'Geneva: World Health Organization',
    year: 2026,
    url: 'https://www.who.int/publications/i/item/9789240122680'
  },
  {
    id: 'MINSAL-2024-BQL',
    type: 'guideline-national',
    authors: ['Ministerio de Salud de Chile'],
    corporate: true,
    title: 'Orientación técnica para el manejo clínico de la bronquiolitis',
    container: 'Santiago: MINSAL, Subsecretaría de Salud Pública, División de Prevención y Control de Enfermedades',
    year: 2024,
    month: 'nov',
    url: 'https://diprece.minsal.cl/wp-content/uploads/2024/11/Orientacion-Tecnica-Bronquiolitis_v1_IRA_menores_5.pdf',
    note: 'Comparador local (Chile). Tabla oficial del Tal modificado con SpO2; sus umbrales de destino/O2 se muestran como comparación, no como regla principal.'
  },
  {
    id: 'MINSAL-2013-GES-IRA',
    type: 'guideline-national',
    authors: ['Ministerio de Salud de Chile'],
    corporate: true,
    title: 'Guía Clínica AUGE: Infección respiratoria aguda baja de manejo ambulatorio en menores de 5 años',
    container: 'Santiago: MINSAL',
    year: 2013,
    edition: '2a ed.',
    url: 'https://platform.who.int/docs/default-source/mca-documents/policy-documents/guideline/CHL-CH-20-01-GUIDELINE-2013-esp-Infeccion-Respiratoria-Baja-en-menores-de-5-a%C3%B1os.pdf',
    note: 'Comparador local (Chile): protocolo de hospitalización abreviada para SBO y Tal con cianosis.'
  },
  {
    id: 'NICE-NG9',
    type: 'guideline-international',
    authors: ['National Institute for Health and Care Excellence'],
    corporate: true,
    title: 'Bronchiolitis in children: diagnosis and management (NICE guideline NG9)',
    container: 'London: NICE',
    year: 2015,
    updated: '2021 Aug',
    url: 'https://www.nice.org.uk/guidance/ng9',
    note: 'Fuente principal internacional. Criterios de derivación, umbrales de SpO2 (actualización 2021), contraindicación de kinesiterapia torácica sin comorbilidad, signos de alarma para cuidadores.'
  },
  {
    id: 'AAP-2014',
    type: 'guideline-international',
    authors: ['Ralston SL', 'Lieberthal AS', 'Meissner HC', 'Alverson BK', 'Baley JE', 'Gadomski AM', 'et al'],
    title: 'Clinical practice guideline: the diagnosis, management, and prevention of bronchiolitis',
    journal: 'Pediatrics',
    year: 2014,
    volume: '134',
    issue: '5',
    pages: 'e1474-502',
    doi: '10.1542/peds.2014-2742'
  },
  {
    id: 'PREDICT-2025',
    type: 'guideline-international',
    authors: ['Borland ML', 'Loveys K', 'Babl FE', 'Cotterell E', 'Haskell L', "O'Brien S", 'et al'],
    title: 'Australasian Bronchiolitis Guideline: 2025 update',
    journal: 'J Paediatr Child Health',
    year: 2025,
    volume: '61',
    issue: '8',
    pages: '1197-215',
    doi: '10.1111/jpc.70144'
  },
  {
    id: 'HAS-2019',
    type: 'guideline-international',
    authors: ['Haute Autorité de Santé', 'Conseil National Professionnel de Pédiatrie'],
    corporate: true,
    title: 'Prise en charge du 1er épisode de bronchiolite aiguë chez le nourrisson de moins de 12 mois. Recommandation de bonne pratique',
    container: 'Saint-Denis La Plaine: HAS',
    year: 2019,
    month: 'nov',
    url: 'https://www.has-sante.fr/jcms/p_3118113/fr/prise-en-charge-du-1er-episode-de-bronchiolite-aigue-chez-le-nourrisson-de-moins-de-12-mois'
  },
  {
    id: 'COCHRANE-CPT-2023',
    type: 'systematic-review',
    authors: ['Roqué-Figuls M', 'Giné-Garriga M', 'Granados Rugeles C', 'Perrotta C', 'Vilaró J'],
    title: 'Chest physiotherapy for acute bronchiolitis in paediatric patients between 0 and 24 months old',
    journal: 'Cochrane Database Syst Rev',
    year: 2023,
    volume: '4',
    issue: '4',
    pages: 'CD004873',
    doi: '10.1002/14651858.CD004873.pub6'
  },
  {
    id: 'COCHRANE-BD-2014',
    type: 'systematic-review',
    authors: ['Gadomski AM', 'Scribani MB'],
    title: 'Bronchodilators for bronchiolitis',
    journal: 'Cochrane Database Syst Rev',
    year: 2014,
    issue: '6',
    pages: 'CD001266',
    doi: '10.1002/14651858.CD001266.pub4'
  },
  {
    id: 'TAL-1983',
    type: 'rct',
    authors: ['Tal A', 'Bavilski C', 'Yohai D', 'Bearman JE', 'Gorodischer R', 'Moses SW'],
    title: 'Dexamethasone and salbutamol in the treatment of acute wheezing in infants',
    journal: 'Pediatrics',
    year: 1983,
    volume: '71',
    issue: '1',
    pages: '13-8',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Tal+A%5Bau%5D+dexamethasone+salbutamol+acute+wheezing+infants+1983',
    note: 'Publicación original de la escala de Tal.'
  },
  {
    id: 'GOLAN-TRIPTO-2018',
    type: 'validation-study',
    authors: ['Golan-Tripto I', 'Goldbart A', 'Akel K', 'Dizitzer Y', 'Novack V', 'Tal A'],
    title: 'Modified Tal Score: validated score for prediction of bronchiolitis severity',
    journal: 'Pediatr Pulmonol',
    year: 2018,
    volume: '53',
    issue: '6',
    pages: '796-801',
    doi: '10.1002/ppul.24007'
  },
  {
    id: 'LUARTE-2019',
    type: 'validation-study',
    authors: ['Luarte-Martínez S', 'Rodríguez-Núñez I', 'Astudillo P'],
    title: 'Validez y confiabilidad de la escala de Tal modificada en niños chilenos. Estudio multicéntrico',
    journal: 'Arch Argent Pediatr',
    year: 2019,
    volume: '117',
    issue: '4',
    pages: 'e340-6',
    url: 'https://www.sap.org.ar/docs/publicaciones/archivosarg/2019/v117n4a11.pdf',
    note: 'Validez predictiva adecuada (AUC 0,83-0,87) pero baja confiabilidad interobservador (CCI 0,17): reevaluar con el mismo evaluador.'
  },
  {
    id: 'FLEMING-2011',
    type: 'systematic-review',
    authors: ['Fleming S', 'Thompson M', 'Stevens R', 'Heneghan C', 'Plüddemann A', 'Maconochie I', 'et al'],
    title: 'Normal ranges of heart rate and respiratory rate in children from birth to 18 years of age: a systematic review of observational studies',
    journal: 'Lancet',
    year: 2011,
    volume: '377',
    issue: '9770',
    pages: '1011-8',
    doi: '10.1016/S0140-6736(10)62226-X',
    note: 'Valores tomados del apéndice web (Web Tables 4 y 5), copia alojada por la autora: http://www.susz.me.uk/pubs/Fleming2011_Lancet_Webappendix.pdf'
  },
  {
    id: 'DIECKMANN-2010',
    type: 'clinical-method',
    authors: ['Dieckmann RA', 'Brownstein D', 'Gausche-Hill M'],
    title: 'The pediatric assessment triangle: a novel approach for the rapid evaluation of children',
    journal: 'Pediatr Emerg Care',
    year: 2010,
    volume: '26',
    issue: '4',
    pages: '312-5',
    doi: '10.1097/PEC.0b013e3181d6db37'
  },
  {
    id: 'HORECZKO-2013',
    type: 'validation-study',
    authors: ['Horeczko T', 'Enriquez B', 'McGrath NE', 'Gausche-Hill M', 'Lewis RJ'],
    title: 'The Pediatric Assessment Triangle: accuracy of its application by nurses in the triage of children',
    journal: 'J Emerg Nurs',
    year: 2013,
    volume: '39',
    issue: '2',
    pages: '182-9',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4318552'
  },
  {
    id: 'FERNANDEZ-2017',
    type: 'narrative-review',
    authors: ['Fernandez A', 'Benito J', 'Mintegi S'],
    title: 'Is this child sick? Usefulness of the Pediatric Assessment Triangle in emergency settings',
    journal: 'J Pediatr (Rio J)',
    year: 2017,
    volume: '93',
    issue: 'Suppl 1',
    pages: '60-7',
    url: 'https://www.scielo.br/j/jped/a/5d8m7zZKJXcwDV9YM8cgFHx/?lang=en'
  },
  {
    id: 'FRANKLIN-2018',
    type: 'rct',
    authors: ['Franklin D', 'Babl FE', 'Schlapbach LJ', 'Oakley E', 'Craig S', 'Neutze J', 'et al'],
    title: 'A randomized trial of high-flow oxygen therapy in infants with bronchiolitis',
    journal: 'N Engl J Med',
    year: 2018,
    volume: '378',
    issue: '12',
    pages: '1121-31',
    doi: '10.1056/NEJMoa1714855'
  },
  {
    id: 'KEPREOTES-2017',
    type: 'rct',
    authors: ['Kepreotes E', 'Whitehead B', 'Attia J', 'Oldmeadow C', 'Collison A', 'Searles A', 'et al'],
    title: 'High-flow warm humidified oxygen versus standard low-flow nasal cannula oxygen for moderate bronchiolitis (HFWHO RCT): an open, phase 4, randomised controlled trial',
    journal: 'Lancet',
    year: 2017,
    volume: '389',
    issue: '10072',
    pages: '930-9',
    doi: '10.1016/S0140-6736(17)30061-2'
  },
  {
    id: 'CUNNINGHAM-2015',
    type: 'rct',
    authors: ['Cunningham S', 'Rodriguez A', 'Adams T', 'Boyd KA', 'Butcher I', 'Enderby B', 'et al'],
    title: 'Oxygen saturation targets in infants with bronchiolitis (BIDS): a double-blind, randomised, equivalence trial',
    journal: 'Lancet',
    year: 2015,
    volume: '386',
    issue: '9998',
    pages: '1041-8',
    doi: '10.1016/S0140-6736(15)00163-4'
  },
  {
    id: 'MUSSMAN-2013',
    type: 'observational',
    authors: ['Mussman GM', 'Parker MW', 'Statile A', 'Sucharew H', 'Brady PW'],
    title: 'Suctioning and length of stay in infants hospitalized with bronchiolitis',
    journal: 'JAMA Pediatr',
    year: 2013,
    volume: '167',
    issue: '5',
    pages: '414-21',
    doi: '10.1001/jamapediatrics.2013.36'
  },
  {
    id: 'CONESA-SEGURA-2019',
    type: 'rct',
    authors: ['Conesa-Segura E', 'Reyes-Dominguez SB', 'Ríos-Díaz J', 'Ruiz-Pacheco MÁ', 'Palazón-Carpe C', 'Sánchez-Solís M'],
    title: 'Prolonged slow expiration technique improves recovery from acute bronchiolitis in infants: FIBARRIX randomized controlled trial',
    journal: 'Clin Rehabil',
    year: 2019,
    volume: '33',
    issue: '3',
    pages: '504-15',
    url: 'https://search.pedro.org.au/search-results/record-detail/56445'
  },
  {
    id: 'GOMES-2016',
    type: 'rct',
    authors: ['Gomes GR', 'Calvete FP', 'Rosito GF', 'Donadio MV'],
    title: 'Rhinopharyngeal retrograde clearance induces less respiratory effort and fewer adverse effects in comparison with nasopharyngeal aspiration in infants with acute viral bronchiolitis',
    journal: 'Respir Care',
    year: 2016,
    volume: '61',
    issue: '12',
    pages: '1613-9',
    doi: '10.4187/respcare.04685'
  },
  {
    id: 'GAJDOS-2010',
    type: 'rct',
    authors: ['Gajdos V', 'Katsahian S', 'Beydon N', 'Abadie V', 'de Pontual L', 'Larrar S', 'et al'],
    title: 'Effectiveness of chest physiotherapy in infants hospitalized with acute bronchiolitis: a multicenter, randomized, controlled trial',
    journal: 'PLoS Med',
    year: 2010,
    volume: '7',
    issue: '9',
    pages: 'e1000345',
    doi: '10.1371/journal.pmed.1000345'
  },
  {
    id: 'GINA-2025',
    type: 'guideline-international',
    authors: ['Global Initiative for Asthma'],
    corporate: true,
    title: 'Global strategy for asthma management and prevention, 2025 update. Chapter 12: management of worsening asthma and exacerbations in children 5 years and younger',
    container: 'Fontana (WI): GINA',
    year: 2025,
    month: 'may',
    url: 'https://ginasthma.org/wp-content/uploads/2025/05/GINA-2025_tracked-for-archive-WMSA.pdf',
    note: 'Fuente principal para sibilancias/SBO en ≤ 5 años: gravedad (Box 12-2), traslado inmediato (Box 12-3), manejo inicial (Box 12-4), alta.'
  },
  {
    id: 'OLEARY-2015',
    type: 'observational',
    authors: ["O'Leary F", 'Hayen A', 'Lockie F', 'Peat J'],
    title: 'Defining normal ranges and centiles for heart and respiratory rates in infants and children: a cross-sectional study of patients attending an Australian tertiary hospital paediatric emergency department',
    journal: 'Arch Dis Child',
    year: 2015,
    volume: '100',
    issue: '8',
    pages: '733-7',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4518754',
    note: 'Centiles de urgencia pediátrica (111 696 registros): mediana de FC mayor que Fleming; fuente alternativa/comparador.'
  },
  {
    id: 'BONAFIDE-2013',
    type: 'observational',
    authors: ['Bonafide CP', 'Brady PW', 'Keren R', 'Conway PH', 'Marsolo K', 'Daymont C'],
    title: 'Development of heart and respiratory rate percentile curves for hospitalized children',
    journal: 'Pediatrics',
    year: 2013,
    volume: '131',
    issue: '4',
    pages: 'e1150-7',
    doi: '10.1542/peds.2012-2443',
    note: 'Percentiles en niños hospitalizados; comparador para pacientes enfermos.'
  },
  {
    id: 'SANTOS-2024',
    type: 'observational',
    authors: ['Santos ACEZ', 'Caiado CM', 'Lopes AGD', 'de França GC', 'et al'],
    title: 'Comparative analysis of predictors of failure for high-flow nasal cannula in bronchiolitis',
    journal: 'PLoS One',
    year: 2024,
    volume: '19',
    issue: '11',
    pages: 'e0309523',
    doi: '10.1371/journal.pone.0309523',
    note: 'SpO2/FiO2 a las 12 h: punto de corte 269 con AUC 0,64 (discriminación pobre); ROX y Wood-Downes-Ferrés mejores.'
  },
  {
    id: 'PARIS-2015',
    type: 'rct',
    authors: ['Franklin D', 'Dalziel S', 'Schlapbach LJ', 'Babl FE', 'Oakley E', 'Craig SS', 'et al'],
    title: 'Early high flow nasal cannula therapy in bronchiolitis, a prospective randomised control trial (protocol): a Paediatric Acute Respiratory Intervention Study (PARIS)',
    journal: 'BMC Pediatr',
    year: 2015,
    volume: '15',
    pages: '183',
    doi: '10.1186/s12887-015-0501-x',
    note: 'Protocolo del ensayo PARIS: flujo 2 L/kg/min (máx. 25 L/min) y definición operacional de falla (FiO2 ≥ 40%).'
  },
  {
    id: 'DECRETO-41-2012',
    type: 'regulation',
    authors: ['Ministerio de Salud de Chile'],
    corporate: true,
    title: 'Decreto N.º 41: Aprueba reglamento sobre fichas clínicas',
    container: 'Santiago: Diario Oficial de la República de Chile, Subsecretaría de Redes Asistenciales',
    year: 2012,
    month: 'dic 15',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=1046753',
    note: 'Art. 6: antecedentes mínimos de toda ficha clínica (identificación del paciente, ficha y prestador, registro cronológico de atenciones, decisiones del paciente). Base de las variables obligatorias del informe.'
  },
  {
    id: 'MINSAL-NT231-2023',
    type: 'standard',
    authors: ['Ministerio de Salud de Chile'],
    corporate: true,
    title: 'Norma Técnica N.º 231 «Estándares de Información en Salud» (reemplaza la Norma Técnica N.º 820)',
    container: 'Santiago: Diario Oficial de la República de Chile, Departamento de Estadísticas e Información de Salud (DEIS)',
    year: 2023,
    month: 'mar 6',
    url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2023/03/06/43494/01/2280987.pdf',
    note: 'Estándares nacionales de datos de identificación de personas, prestadores y atenciones. Su texto íntegro se publica en minsal.cl; los dominios de valores exactos requieren confirmación humana.'
  },
  {
    id: 'MINSAL-FHIR-URG-2026',
    type: 'standard',
    authors: ['Ministerio de Salud de Chile, Unidad de Interoperabilidad'],
    corporate: true,
    title: 'Guía de implementación FHIR «Atención de Urgencia Interoperable» (v0.1.2, borrador para votación)',
    container: 'Santiago: MINSAL',
    year: 2026,
    url: 'https://build.fhir.org/ig/Minsal-CL/IG_Urgencia/artifacts.html',
    note: 'Borrador (ballot) que desarrolla la NT 231 para urgencia: categorización (ESI), medio de llegada, procedencia, previsión, signos vitales, diagnóstico, procedimientos, tipo de egreso/indicación de alta. Usado solo como referencia de estructura del registro.'
  },
  {
    id: 'WHO-ICD10-2019',
    type: 'standard',
    authors: ['World Health Organization'],
    corporate: true,
    title: 'International Statistical Classification of Diseases and Related Health Problems, 10th Revision (ICD-10). Version 2019',
    container: 'Geneva: WHO',
    year: 2019,
    url: 'https://icd.who.int/browse10/2019/en',
    note: 'CIE-10: J21.0-J21.9 (bronquiolitis aguda), R06.2 (sibilancias), J45.9 (asma no especificada). Clasificación usada por el DEIS para diagnósticos.'
  }
]);

const BY_ID = new Map(REFERENCES.map((r) => [r.id, r]));

export function getReference(id) {
  const ref = BY_ID.get(id);
  if (!ref) {
    const err = new Error(`Referencia desconocida: ${id}`);
    err.code = 'UNKNOWN_REFERENCE';
    throw err;
  }
  return ref;
}

export function hasReference(id) {
  return BY_ID.has(id);
}

function authorList(ref) {
  return ref.authors.join(', ');
}

// Vancouver / NLM style.
export function formatVancouver(refOrId) {
  const ref = typeof refOrId === 'string' ? getReference(refOrId) : refOrId;
  const authors = authorList(ref);
  const link = ref.doi ? ` doi:${ref.doi}` : ref.url ? ` Disponible en: ${ref.url}` : '';
  if (ref.journal) {
    const vol = ref.volume ? `;${ref.volume}` : ';';
    const iss = ref.issue ? `(${ref.issue})` : '';
    return `${authors}. ${ref.title}. ${ref.journal}. ${ref.year}${vol}${iss}:${ref.pages}.${link}`;
  }
  const edition = ref.edition ? ` ${ref.edition}` : '';
  const date = ref.month ? `${ref.year} ${ref.month}` : `${ref.year}`;
  const upd = ref.updated ? ` [actualizado ${ref.updated}]` : '';
  return `${authors}. ${ref.title}.${edition} ${ref.container}; ${date}${upd}.${link}`;
}

export function referencesFor(ids) {
  return ids.map((id) => {
    const ref = getReference(id);
    return { id, type: ref.type, typeLabel: EVIDENCE_TYPES[ref.type], citation: formatVancouver(ref), link: ref.doi ? `https://doi.org/${ref.doi}` : ref.url || null };
  });
}

// Integrity audit used by tests and tools/check-evidence.mjs
export function auditReferences() {
  const problems = [];
  const seen = new Set();
  for (const r of REFERENCES) {
    if (seen.has(r.id)) problems.push(`${r.id}: id duplicado`);
    seen.add(r.id);
    if (!EVIDENCE_TYPES[r.type]) problems.push(`${r.id}: tipo de evidencia inválido`);
    if (!r.title || !r.year || !Array.isArray(r.authors) || r.authors.length === 0) problems.push(`${r.id}: faltan título/año/autores`);
    if (!r.doi && !r.url) problems.push(`${r.id}: requiere DOI o URL verificable`);
    if (r.journal && (!r.pages)) problems.push(`${r.id}: artículo sin páginas`);
    if (!r.journal && !r.container) problems.push(`${r.id}: documento sin editorial/contenedor`);
  }
  return { ok: problems.length === 0, count: REFERENCES.length, problems };
}
