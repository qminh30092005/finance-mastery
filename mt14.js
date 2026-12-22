const mtNames={"verbal.english": "Verbal English", "eq.professional": "Professional Conduct", "fin.core": "Finance Foundations", "arg.structure": "Argument Structure", "arg.assumption": "Assumptions", "arg.strength": "Strengthening, Weakening and Evaluating Evidence", "arg.inference": "Inference, Deduction and Interpretation", "arg.verbal": "True/False/Cannot Say and Reading Comprehension", "arg.fallacy": "Fallacies and Cognitive Biases", "arg.business": "Business and Financial Argument and Evidence-Based Decision Making", "eq.emotion": "Recognising and Regulating Emotions", "eq.sjt": "Situational Judgement", "biz.case": "Business Case Analysis and Decision-Making", "logic.deductive": "Deductive Reasoning: Syllogisms, Necessary and Sufficient Conditions", "logic.series": "Number, Letter and Symbol Series", "logic.analytical": "Analytical Reasoning: Ordering, Scheduling and Grouping", "logic.abstract": "Abstract and Spatial Reasoning", "logic.process": "Flowcharts, Processes and Rule Application", "quant.arith": "Arithmetic, Ratios and Averages", "quant.percent": "Percentages, Growth Rates and CAGR", "quant.algebra": "Algebra and Quantitative Modelling", "quant.bizmath": "Business Mathematics: Costs, Profit and Break-even", "quant.ds": "Data Sufficiency", "quant.finmath": "Financial Mathematics: Interest Rates, Time Value of Money, NPV and IRR", "quant.fx": "Exchange Rates and Currency Conversion", "quant.stats": "Probability and Statistics", "quant.di": "Data Interpretation: Tables and Charts", "tech.excel": "Excel and Analytical Tools", "tech.fintech": "Fintech, Digital Payments and Blockchain", "tech.securities": "Technology in Securities Trading and Investment", "tech.prompt": "Generative AI at Work: Prompt Design and Workflow Automation"}
const mtGroups={fin:'Numerical Reasoning & Data Interpretation',verbal:'Critical Reasoning',quant:'Numerical Reasoning & Data Interpretation',logic:'Logical Reasoning',arg:'Critical Reasoning',eq:'Emotional Intelligence & Situational Judgement',biz:'Business Case',tech:'Technology & Digital Skills'}
const mtGroup=id=>mtGroups[String(id).split('.')[0]]
function mtName(id,fallback){return id==='biz.case'?'Business Case':id==='quant.sample'?'Numerical Reasoning Sample Test':mtNames[id]||fallback}
const caseFiles=[
['slidebuoi1chinh','Case Overview & Market Entry'],
['slidebaigiang1','Profitability Case'],
['slidebaigiang2','New Product Launch'],
['slidebaigiang6','Brand Communication'],
['slidebaigiang7','Case Interview'],
['slidemacase','M&A Case'],
['interpretchartandgraphs','Interpret Charts & Graphs'],
['dapanmocktest','Mock Test Answers'],
['slidebaigiang5','Lecture 5'],
['slidebuoi1','Session 1']
]
function caseTitle(file){
 const key=file.normalize('NFD').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]/g,'').replace(/(pdf|pptx)+$/,'')
 return caseFiles.find(([k,v])=>k===key||v.toLowerCase().replace(/[^a-z0-9]/g,'')===key)?.[1]||''
}
const caseLink='<a class="continue" href="#lib?goal=mt&topic=biz.case">Business Case · Reference Library　→</a>'
const mtLessons=['Build vs. Buy','EBITDA Normalization','Enterprise Value to Equity Value','Synergies & Maximum Bid Price','Leverage & Exit Returns','Due Diligence & Post-Merger Integration','Numerical Reasoning Checks','Professional Judgement & Conflicts of Interest','Reading Comprehension & Inference','Financial Vocabulary in Context','Business English & Payment Terms','Linking the Three Financial Statements','DuPont Analysis','Cost of Capital & Capital Budgeting','Equities, Bonds & Portfolio Hedging','Interest Rates & Monetary Transmission','Banking & Maturity Mismatch','Business Models & Unit Economics','Expansion Strategy & Market Share','Macroeconomic Analysis in Business Cases']
const mtCases=['An Phú Cold Chain Acquisition','Leveraged Buyout of a Retail Platform','Distribution Strategy: Build or Buy?','Stock-for-Stock Merger']
