(() => {
"use strict";
const services=Object.freeze({
  "assessment-report": {
    "label": "Psychological Assessment Report Drafting & Review",
    "subject": "Assessment Report Support Inquiry",
    "fee": "$300 per hour",
    "qualification": "Requesting evaluator retains responsibility for assessment procedures, interpretation, conclusions and release."
  },
  "external-supervision": {
    "label": "External Clinical Supervision",
    "subject": "External Clinical Supervision Inquiry",
    "fee": "$200 per hour",
    "qualification": "Eligible external counselors and trainees only; requirements and written agreement must be confirmed."
  },
  "clinical-consultation": {
    "label": "Individual Clinical Consultation",
    "subject": "Individual Clinical Consultation Inquiry",
    "fee": "$200 per hour",
    "qualification": "Advisory consultation only; requesting clinician retains responsibility. Not emergency coverage."
  },
  "scholarly-review": {
    "label": "Academic & Scholarly Review",
    "subject": "Academic and Scholarly Review Inquiry",
    "fee": "$200 per hour",
    "qualification": "Conceptual and editorial feedback on original work; no ghostwriting or guaranteed outcomes."
  },
  "education-speaking": {
    "label": "Professional Education & Speaking",
    "subject": "Professional Education and Speaking Inquiry",
    "fee": "$450 per event",
    "qualification": "Custom engagements and multi-session programs individually scoped. CE credit only through an appropriate approved sponsor or qualifying collaboration."
  },
  "organization": {
    "label": "Organizational Professional Services",
    "subject": "Organizational Professional Services Inquiry",
    "fee": "Scope and fees confirmed individually.",
    "qualification": "Organizational scope and applicable qualifications confirmed before engagement."
  },
  "clinician-peer": {
    "label": "Clinician Peer Consultation Group",
    "subject": "Clinician Peer Consultation Group Inquiry",
    "fee": "Group fees confirmed before participation.",
    "qualification": "For practicing clinicians; clinical material must be appropriately de-identified."
  },
  "student-peer": {
    "label": "Student Peer Consultation Group",
    "subject": "Student Peer Consultation Group Inquiry",
    "fee": "Group fees confirmed before participation.",
    "qualification": "For graduate and doctoral trainees; peer consultation, not supervision. Clinical material must be appropriately de-identified."
  }
});
const get=id=>document.getElementById(id), form=get("professional-inquiry-form");
if(!form)return;
const controls=get("pi-controls"), service=get("pi-service"), fee=get("pi-fee"), status=get("pi-status"), fallback=get("pi-email-fallback");
const known=code=>Object.prototype.hasOwnProperty.call(services,code);
const routeCode=()=>/^#service=([a-z-]+)$/.exec(location.hash)?.[1]||"";
let initial=routeCode();
const fields=[...form.querySelectorAll("input,select")], sections=[[get("pi-supervision"),"external-supervision"],[get("pi-education"),"education-speaking"]];
function clearError(el){el.removeAttribute("aria-invalid");const err=get(el.id+"-error");if(err){err.textContent="";err.hidden=true;}}
function clearStatus(){status.hidden=true;status.textContent="";status.removeAttribute("data-error");}
function sync(){
 const selected=known(service.value)?services[service.value]:null;
 for(const [section,code] of sections){const show=service.value===code||(code==="education-speaking"&&service.value==="organization"&&get("pi-scope").value==="Presentation, workshop or training");section.hidden=!show;section.disabled=!show;if(!show)for(const el of section.querySelectorAll("input,select")){el.value="";clearError(el);}}
 fee.textContent=selected?selected.fee+". "+selected.qualification:"Choose a service to view pricing and qualifications.";
 fallback.href="mailto:info@stonebridgepsychgroup.com?subject="+encodeURIComponent(selected?selected.subject:"Professional Services Inquiry");
 fallback.textContent=selected?"Email about "+selected.label:"Email Stonebridge Professional Services";clearError(service);clearStatus();
}
function review(){
 clearStatus();const bad=[];
 for(const el of fields){clearError(el);if(el.matches(":disabled"))continue;let message="";
 if(el.required&&(el.type==="checkbox"?!el.checked:!el.value.trim()))message=el.type==="checkbox"?"Please acknowledge the professional safeguards.":"This field is required.";
 else if(el.id==="pi-service"&&!known(el.value))message="Choose an established professional service.";
 else if(el.validity.typeMismatch)message="Enter a valid professional email address.";
 else if(!el.validity.valid)message="Check the format or length of this field.";
 if(message){el.setAttribute("aria-invalid","true");const err=get(el.id+"-error");err.textContent=message;err.hidden=false;bad.push(el);}}
 if(bad.length){status.textContent="Please correct the highlighted fields before reviewing your inquiry.";status.dataset.error="true";status.hidden=false;bad[0].focus();return;}
 status.textContent="Preview review complete. Your inquiry has NOT been submitted or sent. Delivery is disabled. Use the direct email fallback to contact Stonebridge separately.";status.hidden=false;status.focus();
}
function reset(){form.reset();service.value=known(initial)?initial:"";fields.forEach(clearError);sync();}
form.addEventListener("submit",e=>{e.preventDefault();review();});
get("pi-review").addEventListener("click",review);
get("pi-clear").addEventListener("click",()=>{reset();service.focus();});
form.addEventListener("input",e=>{clearStatus();if(e.target.id)clearError(e.target);});
service.addEventListener("change",sync);
get("pi-scope").addEventListener("change",sync);
window.addEventListener("hashchange",()=>{initial=routeCode();reset();});
window.addEventListener("pagehide",reset);
controls.disabled=false;reset();
})();