-- 청첩장 "연락하기"에 쓰는 신랑·신부와 혼주 연락처 항목
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('wedding-groom-phone','wedding','groom_phone','신랑 연락처','text',0,'비워 두면 연락하기 목록에서 빠집니다.','010-0000-0000',13,unixepoch()*1000,unixepoch()*1000),
 ('wedding-bride-phone','wedding','bride_phone','신부 연락처','text',0,'비워 두면 연락하기 목록에서 빠집니다.','010-0000-0000',14,unixepoch()*1000,unixepoch()*1000),
 ('wedding-groom-father-phone','wedding','groom_father_phone','신랑 아버지 연락처','text',0,'비워 두면 연락하기 목록에서 빠집니다.','010-0000-0000',15,unixepoch()*1000,unixepoch()*1000),
 ('wedding-groom-mother-phone','wedding','groom_mother_phone','신랑 어머니 연락처','text',0,'비워 두면 연락하기 목록에서 빠집니다.','010-0000-0000',16,unixepoch()*1000,unixepoch()*1000),
 ('wedding-bride-father-phone','wedding','bride_father_phone','신부 아버지 연락처','text',0,'비워 두면 연락하기 목록에서 빠집니다.','010-0000-0000',17,unixepoch()*1000,unixepoch()*1000),
 ('wedding-bride-mother-phone','wedding','bride_mother_phone','신부 어머니 연락처','text',0,'비워 두면 연락하기 목록에서 빠집니다.','010-0000-0000',18,unixepoch()*1000,unixepoch()*1000);
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at)
 SELECT p.id,f.id,'010-0000-0000',unixepoch()*1000
 FROM posts p JOIN board_fields f ON f.board_slug='wedding' AND f.field_key LIKE '%\_phone' ESCAPE '\' AND f.field_key<>'phone'
 WHERE p.board='wedding' AND p.slug='invitation';
