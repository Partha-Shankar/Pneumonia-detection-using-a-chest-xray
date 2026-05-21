# ==============================================================================
# medical_guidelines.py - Medical Guidelines and Treatment Protocol Module
# ==============================================================================
import re
try:
    from Bio import Entrez
    PUBMED_AVAILABLE = True
except ImportError:
    PUBMED_AVAILABLE = False
    print("Warning: Bio.Entrez not available. Install with: pip install biopython")

class MedicalGuidelinesMatcher:
    """Match AI findings to medical guidelines and generate treatment protocols"""
    
    def search_pubmed(self, query, max_results=5):
        """Search PubMed for relevant medical literature"""
        if not PUBMED_AVAILABLE:
            return []
        
        try:
            Entrez.email = "pneumonia.ai@research.local"
            
            # Search for articles
            handle = Entrez.esearch(db="pubmed", term=query, retmax=max_results, sort="relevance")
            record = Entrez.read(handle)
            pubmed_ids = record["IdList"]
            
            if not pubmed_ids:
                return []
            
            # Fetch article details
            handle = Entrez.efetch(db="pubmed", id=pubmed_ids, rettype="abstract", retmode="xml")
            articles = Entrez.read(handle)
            
            results = []
            for article in articles['PubmedArticle']:
                try:
                    medline = article['MedlineCitation']
                    pmid = str(medline['PMID'])
                    article_data = medline['Article']
                    
                    title = str(article_data['ArticleTitle'])
                    
                    # Get abstract
                    abstract = ""
                    if 'Abstract' in article_data and 'AbstractText' in article_data['Abstract']:
                        abstract_texts = article_data['Abstract']['AbstractText']
                        if isinstance(abstract_texts, list):
                            abstract = " ".join([str(t) for t in abstract_texts])
                        else:
                            abstract = str(abstract_texts)
                    
                    # Get authors
                    authors = []
                    if 'AuthorList' in article_data:
                        for author in article_data['AuthorList']:
                            if 'LastName' in author and 'ForeName' in author:
                                authors.append(f"{author['ForeName']} {author['LastName']}")
                    
                    # Get publication year
                    year = ""
                    if 'PubDate' in article_data:
                        pub_date = article_data['PubDate']
                        if 'Year' in pub_date:
                            year = str(pub_date['Year'])
                    
                    results.append({
                        'title': title,
                        'abstract': abstract[:500] if len(abstract) > 500 else abstract,
                        'url': f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                        'pmid': pmid,
                        'authors': authors[:3],
                        'year': year
                    })
                except Exception as e:
                    print(f"Error parsing PubMed article: {e}")
                    continue
            
            return results
        except Exception as e:
            print(f"PubMed search error: {e}")
            return []
    
    def get_cdc_guidelines(self):
        """Get CDC pneumonia treatment guidelines"""
        guidelines = [
            {
                'source': 'CDC - Community-Acquired Pneumonia Treatment',
                'condition': 'Community-Acquired Pneumonia (CAP)',
                'recommendation': 'Empiric antibiotic therapy should be initiated promptly. For outpatient treatment: Amoxicillin 1g TID or Doxycycline 100mg BID. For hospitalized patients: Ceftriaxone 1-2g IV q24h + Azithromycin 500mg IV q24h.',
                'evidence_level': 'High',
                'url': 'https://www.cdc.gov/pneumonia/hcp/treatment.html',
                'organization': 'CDC'
            },
            {
                'source': 'CDC - Severe Pneumonia Management',
                'condition': 'Severe Community-Acquired Pneumonia',
                'recommendation': 'ICU admission recommended for patients with severe CAP. Empiric broad-spectrum antibiotics: Ceftriaxone 2g IV q24h + Azithromycin 500mg IV q24h. Consider vancomycin if MRSA suspected.',
                'evidence_level': 'High',
                'url': 'https://www.cdc.gov/pneumonia/hcp/treatment.html',
                'organization': 'CDC'
            }
        ]
        
        return guidelines
    
    def get_who_guidelines(self):
        """Get WHO pneumonia guidelines"""
        guidelines = [
            {
                'source': 'WHO - Pneumonia Treatment Guidelines',
                'condition': 'Pneumonia in Adults',
                'recommendation': 'First-line treatment: Amoxicillin 1g TID for 5-7 days. For severe cases: Ceftriaxone 1-2g IV q24h. Oxygen therapy to maintain SpO2 >90%.',
                'evidence_level': 'High',
                'url': 'https://www.who.int/publications/i/item/9789241548151',
                'organization': 'WHO'
            }
        ]
        
        return guidelines
    
    def extract_treatment_recommendations(self, text):
        """Extract treatment-related sentences using NLP keywords"""
        if not text:
            return []
        
        # Split into sentences
        sentences = re.split(r'[.!?]+', text)
        
        # Keywords indicating treatment recommendations
        treatment_keywords = [
            'recommend', 'should', 'treatment', 'therapy', 'antibiotic',
            'management', 'first-line', 'empiric', 'guideline', 'dose',
            'mg', 'IV', 'PO', 'q24h', 'TID', 'BID', 'ceftriaxone',
            'azithromycin', 'amoxicillin', 'levofloxacin', 'doxycycline'
        ]
        
        relevant_sentences = []
        for sentence in sentences:
            sentence_lower = sentence.lower().strip()
            if len(sentence_lower) > 20 and any(keyword in sentence_lower for keyword in treatment_keywords):
                relevant_sentences.append(sentence.strip())
        
        return relevant_sentences[:5]
    
    def match_findings_to_guidelines(self, diagnosis, severity, pneumonia_type, affected_percentage, complications):
        """Match AI findings to relevant medical guidelines and evidence"""
        recommendations = []
        
        # Build PubMed query based on findings
        query_parts = []
        
        if pneumonia_type == "BACTERIAL":
            query_parts.append("bacterial pneumonia")
            query_parts.append("community-acquired bacterial pneumonia treatment")
        elif pneumonia_type == "VIRAL":
            query_parts.append("viral pneumonia")
            query_parts.append("viral pneumonia management")
        else:
            query_parts.append("pneumonia diagnosis treatment")
        
        if severity in ["SEVERE", "CRITICAL"]:
            query_parts.append("severe pneumonia ICU")
        
        if complications.get('ardsRisk', 0) > 50:
            query_parts.append("ARDS pneumonia")
        
        if complications.get('sepsisRisk', 0) > 50:
            query_parts.append("sepsis pneumonia")
        
        # Search PubMed
        all_papers = []
        for query in query_parts[:3]:  # Limit to 3 queries
            papers = self.search_pubmed(query, max_results=3)
            all_papers.extend(papers)
        
        # Remove duplicates by PMID
        seen_pmids = set()
        unique_papers = []
        for paper in all_papers:
            if paper['pmid'] not in seen_pmids:
                seen_pmids.add(paper['pmid'])
                unique_papers.append(paper)
        
        # Extract treatment recommendations from papers
        for paper in unique_papers[:5]:  # Limit to 5 papers
            treatment_sentences = self.extract_treatment_recommendations(paper.get('abstract', ''))
            
            if treatment_sentences or 'guideline' in paper['title'].lower():
                evidence_level = 'High' if 'guideline' in paper['title'].lower() else 'Moderate'
                
                recommendations.append({
                    'source': paper['title'],
                    'evidence': treatment_sentences if treatment_sentences else [paper.get('abstract', '')[:200]],
                    'url': paper['url'],
                    'evidence_level': evidence_level,
                    'pmid': paper['pmid'],
                    'year': paper.get('year', ''),
                    'authors': paper.get('authors', []),
                    'type': 'Research Paper'
                })
        
        # Add CDC guidelines
        cdc_guidelines = self.get_cdc_guidelines()
        for guideline in cdc_guidelines:
            if severity in ["SEVERE", "CRITICAL"] and "severe" in guideline['condition'].lower():
                recommendations.append({
                    'source': guideline['source'],
                    'evidence': [guideline['recommendation']],
                    'url': guideline['url'],
                    'evidence_level': guideline['evidence_level'],
                    'organization': guideline['organization'],
                    'type': 'Clinical Guideline'
                })
            elif severity not in ["SEVERE", "CRITICAL"] and "severe" not in guideline['condition'].lower():
                recommendations.append({
                    'source': guideline['source'],
                    'evidence': [guideline['recommendation']],
                    'url': guideline['url'],
                    'evidence_level': guideline['evidence_level'],
                    'organization': guideline['organization'],
                    'type': 'Clinical Guideline'
                })
        
        # Add WHO guidelines
        who_guidelines = self.get_who_guidelines()
        recommendations.extend([{
            'source': g['source'],
            'evidence': [g['recommendation']],
            'url': g['url'],
            'evidence_level': g['evidence_level'],
            'organization': g['organization'],
            'type': 'Clinical Guideline'
        } for g in who_guidelines])
        
        return recommendations[:8]  # Limit to 8 total
    
    def generate_evidence_based_treatment(self, ai_results, guidelines):
        """Generate evidence-based treatment protocol"""
        severity = ai_results.get('severity', 'MILD')
        pneumonia_type = ai_results.get('pneumoniaType', 'UNKNOWN')
        affected_percentage = ai_results.get('affectedAreas', {}).get('total', 0)
        complications = ai_results.get('complications', {})
        
        treatment_protocol = {
            'severity': severity,
            'recommendations': [],
            'antibiotics': [],
            'monitoring': [],
            'follow_up': []
        }
        
        if severity == "CRITICAL":
            treatment_protocol['recommendations'].append("Immediate ICU admission recommended")
            treatment_protocol['antibiotics'] = [
                {
                    'drug': 'Ceftriaxone',
                    'dose': '2g IV',
                    'frequency': 'q24h',
                    'rationale': 'Broad-spectrum coverage for severe CAP per ATS/IDSA 2019 guidelines'
                },
                {
                    'drug': 'Azithromycin',
                    'dose': '500mg IV',
                    'frequency': 'q24h',
                    'rationale': 'Atypical pathogen coverage'
                }
            ]
            treatment_protocol['monitoring'] = [
                'Continuous pulse oximetry',
                'Serial chest X-rays every 48-72 hours',
                'Daily clinical assessment',
                'Monitor for ARDS/sepsis complications'
            ]
            treatment_protocol['follow_up'] = [
                'Reassess in 48-72 hours',
                'Consider de-escalation if improving',
                'ICU discharge criteria: stable vitals, improving oxygenation'
            ]
            
        elif severity == "SEVERE":
            treatment_protocol['recommendations'].append("Hospital admission for observation and IV antibiotics")
            treatment_protocol['antibiotics'] = [
                {
                    'drug': 'Ceftriaxone',
                    'dose': '1-2g IV',
                    'frequency': 'q24h',
                    'rationale': 'First-line treatment for hospitalized CAP'
                },
                {
                    'drug': 'Levofloxacin',
                    'dose': '750mg IV',
                    'frequency': 'q24h',
                    'rationale': 'Alternative monotherapy option'
                }
            ]
            treatment_protocol['monitoring'] = [
                'Oxygen therapy to maintain SpO2 >90%',
                'Chest X-ray in 48-72 hours',
                'Daily clinical assessment'
            ]
            treatment_protocol['follow_up'] = [
                'Consider transition to oral antibiotics if improving after 24-48 hours',
                'Discharge when afebrile, stable, and able to take oral medications'
            ]
            
        elif severity == "MODERATE":
            treatment_protocol['recommendations'].append("Outpatient management with close monitoring")
            treatment_protocol['antibiotics'] = [
                {
                    'drug': 'Amoxicillin',
                    'dose': '1g PO',
                    'frequency': 'TID',
                    'rationale': 'First-line for mild-moderate CAP per CDC guidelines'
                },
                {
                    'drug': 'Doxycycline',
                    'dose': '100mg PO',
                    'frequency': 'BID',
                    'rationale': 'Alternative for penicillin-allergic patients'
                }
            ]
            treatment_protocol['monitoring'] = [
                'Home monitoring of symptoms',
                'Return if worsening (fever, dyspnea, chest pain)'
            ]
            treatment_protocol['follow_up'] = [
                'Follow-up in 48-72 hours',
                'Reassess if no improvement after 3 days'
            ]
            
        else:  # MILD
            treatment_protocol['recommendations'].append("Outpatient management appropriate")
            treatment_protocol['antibiotics'] = [
                {
                    'drug': 'Amoxicillin',
                    'dose': '500mg-1g PO',
                    'frequency': 'TID',
                    'rationale': 'Standard treatment for mild CAP'
                }
            ]
            treatment_protocol['monitoring'] = [
                'Symptom monitoring at home'
            ]
            treatment_protocol['follow_up'] = [
                'Follow-up if symptoms persist >5 days'
            ]
        
        # Add duration
        treatment_protocol['duration'] = '5-7 days' if severity in ["CRITICAL", "SEVERE"] else '5-7 days'
        
        # Add special considerations
        if complications.get('ardsRisk', 0) > 50:
            treatment_protocol['recommendations'].append("High ARDS risk - consider early mechanical ventilation if needed")
        
        if complications.get('sepsisRisk', 0) > 50:
            treatment_protocol['recommendations'].append("High sepsis risk - monitor for organ dysfunction")
        
        return treatment_protocol

