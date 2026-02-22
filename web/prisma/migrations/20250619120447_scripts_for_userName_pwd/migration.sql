update staff set emp_id = 'PESTICIDES_JOA_750_1' where id =  '2998c5df-a6e5-491b-8d8f-a895caffd86e';
update staff set emp_id = 'PESTICIDES_JOA_750_2' where id =  '13cc3b2a-2df9-4f3b-b863-9b142471301f';
 
update staff set username = emp_id where username is null;
 
update staff set login_type = 'USERNAME_PASSWORD', password = crypt('Agri@123', gen_salt('bf', 8)) where role = 'STAFF';