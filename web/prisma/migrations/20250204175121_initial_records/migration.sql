-- initial records for super-admin-user
INSERT INTO "admin" (
  id, username, password, privilege, is_deleted
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'super-admin',
  '$2b$10$7QFj9aAFYX8Cf6/dc/TkE.zOoDbMdwTQCF8yJXjs5a/NMS4ECmi3G',
  'SUPER',
  false
);

-- initial sample data for jurisdiction 

INSERT INTO jurisdiction (id, state_code, district_code, mandal_code)
VALUES (gen_random_uuid(), 'AP', '510', NULL);
INSERT INTO jurisdiction (id, state_code, district_code, mandal_code)
VALUES (gen_random_uuid(), 'AP', '510', '5037');
INSERT INTO jurisdiction (id, state_code, district_code, mandal_code)
VALUES (gen_random_uuid(), 'AP', '510', '5019');
INSERT INTO jurisdiction (id, state_code, district_code, mandal_code)
VALUES (gen_random_uuid(), 'AP', '510', '5004');
INSERT INTO jurisdiction (id, state_code, district_code, mandal_code)
VALUES (gen_random_uuid(), 'AP', '755', NULL);
INSERT INTO jurisdiction (id, state_code, district_code, mandal_code)
VALUES (gen_random_uuid(), 'AP', '755', '5298');
INSERT INTO jurisdiction (id, state_code, district_code, mandal_code)
VALUES (gen_random_uuid(), 'AP', '755', '5265');

-- initial sample data for application form
INSERT INTO application_form (
    id, name, department, category, level, sub_category, type, flow_config, version, is_deleted
) VALUES 
(
    '00000000-0000-0000-0000-000000000005', 
    'FORM-A', 
    'SEEDS', 
    'MARKETING', 
    'DISTRICT', 
    '', 
    'NEW', 
    '{
      "workflow": {
        "name": "FORM-A",
        "steps": [
          {
            "id": "step1",
            "name": "Initial Review",
            "roles": ["MAO"],
            "actions": [
              {
                "action": "inspection",
                "name": "inspection report",
                "required": true
              },
              {
                "action": "upload_documents",
                "name": "Upload Verification Documents",
                "required": true
              },
              {
                "action": "forward",
                "name": "Forward to Next Step",
                "nextStep": "step2"
              },
              {
                "action": "return",
                "name": "Return to Applicant",
                "previousStep": null
              },
              {
                "action": "reject",
                "name": "Reject Application",
                "endProcess": true
              }
            ]
          },
          {
            "id": "step2",
            "name": "Detailed Verification",
            "roles": ["ADA_REGULAR"],
            "actions": [
              {
                "action": "forward",
                "name": "Forward to Next Step",
                "nextStep": "step3"
              },
              {
                "action": "return",
                "name": "Return to Initial Review",
                "previousStep": "step1"
              }
            ]
          },
          {
            "id": "step3",
            "name": "Forward to Seeds Section",
            "roles": ["DAO"],
            "actions": [
              {
                "action": "forward",
                "name": "Forward to Seeds Section",
                "nextStep": "step4"
              }
            ]
          },
          {
            "id": "step4",
            "name": "Detailed Verification",
            "roles": ["SEED_SECTION_DAO"],
            "actions": [
              {
                "action": "Verification",
                "name": "Application Verification",
                "required": true
              },
              {
                "action": "forward",
                "name": "Forward to Next Step",
                "nextStep": "step5"
              }
            ]
          },
          {
            "id": "step5",
            "name": "Detailed Verification",
            "roles": ["AO_SEEDS"],
            "actions": [
              {
                "action": "Verification",
                "name": "Application Verification",
                "required": true
              },
              {
                "action": "forward",
                "name": "Forward to Next Step",
                "nextStep": "step6"
              }
            ]
          },
          {
            "id": "step6",
            "name": "Detailed Verification",
            "roles": ["DDA_PP"],
            "actions": [
              {
                "action": "Verification",
                "name": "Application Verification",
                "required": true
              },
              {
                "action": "forward",
                "name": "Forward to Next Step",
                "nextStep": "step7"
              }
            ]
          },
          {
            "id": "step7",
            "name": "Final Approval",
            "roles": ["DAO"],
            "actions": [
              {
                "action": "Approval",
                "name": "Approve the Application",
                "required": true
              },
              {
                "action": "return",
                "name": "Return to Applicant",
                "previousStep": null
              },
              {
                "action": "reject",
                "name": "Reject Application",
                "endProcess": true
              }
            ]
          }
        ]
      }
    }', 
    1, 
    false
);
