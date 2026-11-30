# Customer Onboarding -- Stage 1: Problem Framing

## 1. Project Overview

This document records our team's Stage 1 discovery and problem-selection
work for the Customer Onboarding hackathon challenge. The objective is
to understand the onboarding journey, identify worthwhile problems,
compare candidate problems, and select one focused problem for the
prototype.

**Selected candidate problem:** Customers upload incorrect or incomplete
documents.

> **Scope note:** The organisation and its customers are fictional. Any
> organisation-specific process described below is an assumption for
> this hackathon unless supported by a cited research source. We will
> use synthetic examples and data only.

## 2. Understanding the Customer Onboarding Journey

Customer onboarding is the process through which a prospective customer
moves from expressing interest in a service to becoming an active
customer. Depending on the organisation and service, the journey may
involve:

1.  The customer starts an application through a website or with help
    from an employee.
2.  The organisation collects customer and service-related information.
3.  The customer provides supporting information or documents, where
    required.
4.  The submitted information is reviewed or processed.
5.  The organisation decides whether the customer can proceed or whether
    further action is required.
6.  The customer receives an outcome or a request for additional
    information.
7.  If onboarding is completed, the service is established and the
    customer is told how to proceed.

Not every customer necessarily follows the same path. The exact
industry, document requirements, regulations, existing systems, and
business rules are not specified in the challenge brief. We will state
any additional assumptions made by our team.

## 3. Candidate Problems

We identified the following three candidate problems within the customer
onboarding journey.

### 3.1 Candidate Problem 1: Customers Upload Incorrect or Incomplete Documents

**Problem description**

During onboarding, customers may be asked to provide supporting
documents. A customer might upload a document that is missing required
information, is unreadable, is the wrong document type, has expired, or
does not match the information entered in the application. In such
cases, the organisation may need to ask the customer to correct or
resubmit the document.

**Who may experience the problem?**

-   **Customers:** May be unsure which document is required or why an
    uploaded document was not accepted.
-   **Onboarding employees/reviewers:** May need to identify missing
    information, explain the issue, and request a corrected document.
-   **The organisation:** May need to manage additional communication
    and repeated review steps.

**Why it may matter**

-   An application may require additional steps before it can proceed.
-   Customers may have to upload documents more than once.
-   Reviewers may spend time identifying and explaining document issues.
-   Unclear correction requests may make the process confusing for
    customers.

**Possible causes to investigate**

-   Instructions about acceptable documents may not be clear enough.
-   Customers may upload the wrong document type.
-   Required fields or pages may be missing.
-   A file may be blurry, damaged, or unreadable.
-   Information in a document may differ from the application details.

These are possible causes to investigate, not verified findings about a
real organisation.

**Initial hypothesis**

If customers receive clear, timely guidance about missing, unreadable,
or inconsistent document information, they may be able to correct
submission issues earlier in the onboarding process.

**Potential solution direction**

Build a document-submission assistant that checks uploaded files,
extracts relevant information where appropriate, identifies possible
missing fields or inconsistencies, and gives the customer an
understandable correction message. Uncertain cases should be sent to a
human reviewer rather than automatically rejected.

### 3.2 Candidate Problem 2: Document Verification Takes Too Much Time

**Problem description**

After a customer submits supporting documents, the organisation may need
to review the documents and compare their information with the
application. If this work is performed manually, reviewers may need to
repeat similar checks across multiple applications.

**Who may experience the problem?**

-   **Customers:** May wait for the organisation to complete the review.
-   **Reviewers/employees:** May spend time reading documents and
    checking information.
-   **The organisation:** May need to manage review workload and pending
    applications.

**Why it may matter**

-   The review stage may become a bottleneck in onboarding.
-   Repetitive checks may consume employee time.
-   Manual review may be vulnerable to oversight or inconsistent
    handling.
-   Customers may need to wait before receiving an outcome.

**Possible causes to investigate**

-   Documents may arrive in different formats.
-   Information may need to be checked across multiple sources or
    fields.
-   Reviewers may repeat similar extraction and comparison tasks.
-   Applications may require clarification before a decision can be
    made.

These are hypotheses about possible causes; the team's research would be
needed to establish which apply.

**Initial hypothesis**

AI-assisted information extraction and summarisation may reduce
repetitive work for reviewers, while deterministic validation and human
review remain responsible for important decisions.

**Potential solution direction**

Explore an AI-assisted reviewer workspace that extracts information from
documents, presents a structured summary, and highlights items that need
attention. The system should not treat an AI-generated result as final
proof or make consequential decisions without appropriate review.

### 3.3 Candidate Problem 3: Customers Receive No Clear Explanation When Something Goes Wrong

**Problem description**

When an application cannot proceed, a document needs correction, or
additional information is required, customers may not receive a
sufficiently clear explanation of the issue and the next action they
should take.

**Who may experience the problem?**

-   **Customers:** May not understand what went wrong or how to resolve
    it.
-   **Customer support employees:** May need to answer repeated
    questions or explain application requirements.
-   **Onboarding employees:** May need to communicate correction
    requests and follow-up steps.

**Why it may matter**

-   Customers may be uncertain about the status of their application.
-   They may submit the same incorrect information again.
-   Unclear messages may lead to additional support requests.
-   The customer may find it difficult to understand the next step.

**Possible causes to investigate**

-   Status messages may be too general.
-   Error messages may not identify the missing or incorrect
    information.
-   Customers may not be given clear instructions for correcting an
    issue.
-   Communication may not explain what happens after resubmission.

These are possible causes, not confirmed facts about an existing
service.

**Initial hypothesis**

If customers receive specific, understandable explanations and
actionable next steps, they may be better able to resolve onboarding
issues without unnecessary confusion.

**Potential solution direction**

Create a customer-facing guidance feature that explains application
status and converts reviewer-approved issue details into clear next-step
instructions. Any AI-generated explanation should be checked against the
actual application status and organisation-approved rules.

## 4. Evidence, Assumptions, and Hypotheses

The challenge brief establishes that onboarding may involve collecting
customer information, receiving supporting documents, reviewing or
processing information, determining whether a customer can proceed, and
communicating an outcome or further action.

The brief does **not** establish how often the three candidate problems
occur, how much time they consume, or whether a particular organisation
currently uses manual processes. We will not present these points as
proven facts.

  -----------------------------------------------------------------------
  Type                                Current understanding
  ----------------------------------- -----------------------------------
  Given by the brief                  Customer onboarding may involve
                                      collecting information and
                                      supporting documents, reviewing
                                      information, and requesting further
                                      action.

  Researched                          To be completed with credible
                                      sources found by the team. Add the
                                      source name, URL, date, and the
                                      specific finding.

  Assumption                          For this prototype, we assume the
                                      fictional organisation accepts
                                      supporting documents as part of at
                                      least some onboarding applications.

  Hypothesis                          Clearer document checks and
                                      correction guidance may help
                                      customers submit acceptable
                                      documents earlier.

  Unknown                             The actual frequency of incorrect
                                      submissions, the most common
                                      document issues, and the time spent
                                      resolving them.
  -----------------------------------------------------------------------

### Research to complete

Before final submission, the team should add a small number of credible
sources relevant to document submission errors, digital form usability,
document processing, or customer onboarding. For each source, record:

-   Source title and publisher.
-   URL and publication date, if available.
-   The specific finding relevant to the candidate problem.
-   How the finding supports or does not support the team's
    understanding.

Do not invent statistics or cite a source for a claim it does not make.

## 5. Candidate Problem Comparison

We will compare the candidate problems using the following criteria:

-   **Customer impact:** How directly the problem affects the customer's
    ability to complete onboarding.
-   **Business impact:** How the problem may affect employee effort or
    the onboarding process.
-   **AI suitability:** Whether AI can add useful capability beyond
    ordinary deterministic software.
-   **Hackathon feasibility:** Whether a focused, testable prototype can
    be built in the available development time.
-   **Demonstration potential:** Whether the team can demonstrate the
    problem and the proposed response using synthetic examples.

  -----------------------------------------------------------------------
  Candidate problem                   Initial assessment
  ----------------------------------- -----------------------------------
  Customers upload incorrect or       Focused customer problem with a
  incomplete documents                clear opportunity for document
                                      checks and actionable guidance.

  Document verification takes too     Potentially valuable, but the scale
  much time                           of the delay and existing review
                                      process would need validation.

  Customers receive no clear          Clear communication opportunity,
  explanation when something goes     but a useful first version may rely
  wrong                               mainly on status rules and
                                      well-designed messages rather than
                                      AI.
  -----------------------------------------------------------------------

The comparison above is qualitative and preliminary. The team should
record its final scores or reasoning after discussion and research. It
should not be presented as measured evidence.

## 6. Selected Problem

**Selected problem: Customers upload incorrect or incomplete documents
during customer onboarding.**

We selected this problem because it is a focused part of the onboarding
journey and has a clear customer-facing outcome: helping customers
understand whether their submitted documents appear complete and what
they may need to correct.

It also provides a practical opportunity to combine conventional
software checks with an AI-enabled capability. For example,
deterministic code can check required fields and file types, while an AI
or document-processing service can help interpret document content and
produce a readable explanation. Cases that are unclear or potentially
sensitive should be referred to a human reviewer.

The selection is based on the team's initial assessment and hackathon
feasibility. The actual frequency and impact of this problem remain to
be validated.

## 7. Selected Problem Statement

Customers participating in a digital onboarding process may submit
documents that are incomplete, unreadable, of an incorrect type, or
inconsistent with the information entered in their application. When an
issue is identified, the customer may need to be contacted and asked to
submit corrected information. This can create additional steps for the
customer and extra follow-up work for onboarding employees.

**How might we help customers identify and correct document-submission
issues earlier, while giving employees a reliable way to review
uncertain cases?**

## 8. Proposed Direction and Scope

The proposed prototype will focus on checking documents at the point of
submission and helping customers understand possible issues.

### In scope

-   Allow a customer to submit a synthetic onboarding application.
-   Allow the customer to upload a supported sample document.
-   Check basic file requirements and required information.
-   Use an AI-enabled capability to assist with document text
    interpretation or issue explanation.
-   Compare extracted information with relevant application fields where
    appropriate.
-   Show clear correction guidance when a possible issue is found.
-   Provide a human-review path for uncertain results.
-   Store application and review status in a data store.

### Out of scope for the hackathon prototype

-   Real customer data or real identity documents.
-   Connection to real organisational systems.
-   Claims of legally valid identity verification.
-   Automatic final approval or rejection based only on AI output.
-   Production-grade compliance certification or integration with
    government databases.

Mock services and simulated integrations may be used, but they must be
clearly labelled.

## 9. Expected Outcomes and Success Metrics

The prototype will be evaluated using synthetic test cases. The team
will consider the following measures:

  -----------------------------------------------------------------------
  Metric                              How we will evaluate it
  ----------------------------------- -----------------------------------
  Required-information detection      Whether the system identifies
                                      fields intentionally missing from
                                      test documents.

  Extraction correctness              Whether extracted sample values
                                      match the known synthetic document
                                      values.

  Issue identification                Whether the system flags
                                      intentionally introduced document
                                      issues.

  Guidance usefulness                 Whether the correction message
                                      tells the test user what needs
                                      attention and what to do next.

  Human-review handling               Whether unclear or low-confidence
                                      cases are routed for human review.

  Failure handling                    Whether unsupported, unreadable, or
                                      malformed files are handled safely.
  -----------------------------------------------------------------------

We will record actual test results after implementation. We will not
claim real-world time savings or accuracy until supported by suitable
measurements.

## 10. Parked Problems and Next Steps

### Parked Problem 2: Document Verification Takes Too Much Time

**Why it was parked:** It may require a broader understanding of the
organisation's review workflow and how much work is currently manual.
The selected document-submission problem gives us a more focused point
in the customer journey to prototype within the hackathon time.

**Next steps:** Investigate reviewer workflows, identify repetitive
review tasks, and determine whether AI-assisted extraction or
summarisation would provide measurable benefit.

### Parked Problem 3: Customers Receive No Clear Explanation When Something Goes Wrong

**Why it was parked:** Clear status messages and correction instructions
are important, but a basic solution may be achievable through
conventional status and messaging logic. We want the selected problem to
demonstrate a more direct use of document-processing AI.

**Next steps:** Gather examples of confusing status messages, identify
the information customers need at each stage, and test clearer
explanations with users.

## 11. Key Assumptions and Remaining Uncertainties

### Assumptions for this prototype

1.  The fictional organisation requests supporting documents from at
    least some customers.
2.  Customers can submit documents through a digital interface.
3.  The organisation has a set of required document types or information
    fields for the selected scenario.
4.  Employees can review cases that the automated checks cannot
    confidently resolve.
5.  Synthetic documents can represent the cases needed for a
    demonstration.

### Remaining uncertainties

1.  Which document types are required in the chosen onboarding scenario?
2.  What are the most common reasons for document resubmission?
3.  How frequently do customers submit incomplete or incorrect
    documents?
4.  What file formats and document-quality issues should be supported?
5.  Which checks can be performed deterministically and which need AI
    assistance?
6.  What confidence or uncertainty conditions should trigger human
    review?
7.  What additional privacy, security, or regulatory requirements would
    apply in a real organisation?

These uncertainties will guide the design and testing stages.

## 12. Stage 1 Decision Summary

-   **Selected problem:** Customers upload incorrect or incomplete
    documents.
-   **Primary affected stakeholders:** Customers and onboarding
    employees.
-   **Proposed response:** A document-submission assistant that checks
    uploaded documents, identifies possible issues, and provides clear
    correction guidance.
-   **AI role:** Assist with interpreting document content and
    explaining potential issues; AI output will be validated and
    uncertain cases will go to human review.
-   **Decision authority:** The organisation's authorised employee
    retains responsibility for consequential onboarding decisions.
-   **Data:** Synthetic examples only.
-   **Next stage:** Design the user journey, system architecture, data
    model, API contracts, AI workflow, guardrails, and test approach.

------------------------------------------------------------------------

**Stage 1 status:** Problem selected. Research evidence and final team
evaluation should be completed and reviewed before tagging the document
as `stage1-complete`.
