CREATE INDEX idx_public_posts_order ON posts(board,display_order,id) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
CREATE INDEX idx_consultation_recent ON form_submissions(form_id,created_at DESC,id,status);
UPDATE site_settings SET setting_value='["dashboard","users","posts","media","settings","modules","audit","forms"]' WHERE setting_key='enabled_modules';
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('info','기본 정보','첫 번째 글의 전화번호, 주소, 이메일과 업무 시간이 홈페이지 아래에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('info-phone','info','phone','전화번호','text',1,'[]','','02-000-0000',0,unixepoch()*1000,unixepoch()*1000),
 ('info-address','info','address','주소','text',1,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('info-email','info','email','이메일','text',0,'[]','','',2,unixepoch()*1000,unixepoch()*1000),
 ('info-hours','info','hours','업무 시간','text',0,'[]','','',3,unixepoch()*1000,unixepoch()*1000),
 ('info-business','info','business','사업자 정보','text',0,'[]','','사업자등록번호 000-00-00000',4,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('info','info-1','조립건축사사무소','','<p>조립건축사사무소</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('info-1','info-phone','02-000-0000'),
 ('info-1','info-address','서울특별시 성북구 조립로 7, 1층'),
 ('info-1','info-email','hello@jorip-arch.example'),
 ('info-1','info-hours','평일 오전 10시부터 오후 6시까지'),
 ('info-1','info-business','사업자등록번호 000-00-00000'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='info' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('works','작업','대표 이미지가 작업 사진으로, 입력 항목이 상세 정보로 표시됩니다. 앞의 24개 글까지 나옵니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('works-place','works','place','위치','text',0,'[]','','',0,unixepoch()*1000,unixepoch()*1000),
 ('works-use','works','use','용도','text',0,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('works-area','works','area','연면적','text',0,'[]','','128㎡',2,unixepoch()*1000,unixepoch()*1000),
 ('works-year','works','year','준공년도','number',0,'[]','','2025',3,unixepoch()*1000,unixepoch()*1000),
 ('works-shape','works','shape','사진 모양','select',0,'["가로 사진","세로 사진"]','','',4,unixepoch()*1000,unixepoch()*1000),
 ('works-plan','works','plan','도면 이미지 주소','text',0,'[]','미디어에 올린 도면 이미지의 주소를 붙여 넣습니다.','/media/...',5,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('works','work-1','빛을 모으는 방','','<p>빛을 모으는 방</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-2','네 식구의 계단집','','<p>네 식구의 계단집</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-3','숲 쪽 식당','','<p>숲 쪽 식당</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-4','흰 지붕 두 채','','<p>흰 지붕 두 채</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-5','콘크리트 우물','','<p>콘크리트 우물</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-6','바다 앞 마루','','<p>바다 앞 마루</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-7','긴 처마 집','','<p>긴 처마 집</p>',6,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-8','붉은 벽 도서관','','<p>붉은 벽 도서관</p>',7,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-9','열린 계단','','<p>열린 계단</p>',8,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('works','work-10','마당을 지나는 길','','<p>마당을 지나는 길</p>',9,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('work-1','works-place','서울 성북구'),
 ('work-1','works-use','전시장'),
 ('work-1','works-area','214㎡'),
 ('work-1','works-year','2025'),
 ('work-1','works-shape','가로 사진'),
 ('work-1','works-plan','/plan-1.svg'),
 ('work-2','works-place','경기 양평군'),
 ('work-2','works-use','단독주택'),
 ('work-2','works-area','128㎡'),
 ('work-2','works-year','2024'),
 ('work-2','works-shape','세로 사진'),
 ('work-2','works-plan','/plan-2.svg'),
 ('work-3','works-place','강원 평창군'),
 ('work-3','works-use','근린생활시설'),
 ('work-3','works-area','186㎡'),
 ('work-3','works-year','2023'),
 ('work-3','works-shape','가로 사진'),
 ('work-3','works-plan','/plan-3.svg'),
 ('work-4','works-place','충남 공주시'),
 ('work-4','works-use','단독주택'),
 ('work-4','works-area','152㎡'),
 ('work-4','works-year','2024'),
 ('work-4','works-shape','세로 사진'),
 ('work-4','works-plan','/plan-4.svg'),
 ('work-5','works-place','제주 서귀포시'),
 ('work-5','works-use','문화시설'),
 ('work-5','works-area','340㎡'),
 ('work-5','works-year','2022'),
 ('work-5','works-shape','가로 사진'),
 ('work-5','works-plan','/plan-5.svg'),
 ('work-6','works-place','부산 기장군'),
 ('work-6','works-use','숙박시설'),
 ('work-6','works-area','265㎡'),
 ('work-6','works-year','2025'),
 ('work-6','works-shape','가로 사진'),
 ('work-6','works-plan','/plan-6.svg'),
 ('work-7','works-place','전남 담양군'),
 ('work-7','works-use','단독주택'),
 ('work-7','works-area','96㎡'),
 ('work-7','works-year','2023'),
 ('work-7','works-shape','세로 사진'),
 ('work-7','works-plan','/plan-7.svg'),
 ('work-8','works-place','인천 부평구'),
 ('work-8','works-use','공공시설'),
 ('work-8','works-area','1,120㎡'),
 ('work-8','works-year','2022'),
 ('work-8','works-shape','가로 사진'),
 ('work-8','works-plan','/plan-8.svg'),
 ('work-9','works-place','서울 성동구'),
 ('work-9','works-use','사무실'),
 ('work-9','works-area','410㎡'),
 ('work-9','works-year','2023'),
 ('work-9','works-shape','가로 사진'),
 ('work-9','works-plan','/plan-9.svg'),
 ('work-10','works-place','서울 종로구'),
 ('work-10','works-use','단독주택'),
 ('work-10','works-area','118㎡'),
 ('work-10','works-year','2021'),
 ('work-10','works-shape','세로 사진'),
 ('work-10','works-plan','/plan-10.svg'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='works' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('stages','설계 일정','개월 수에 맞춰 막대 길이와 전체 기간이 자동으로 계산됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('stages-months','stages','months','개월 수','number',1,'[]','','',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('stages','stages-1','기획','땅을 살피고 예산과 규모를 정합니다','<p>땅을 살피고 예산과 규모를 정합니다</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stages','stages-2','계획설계','평면과 모형으로 집의 모양을 정합니다','<p>평면과 모형으로 집의 모양을 정합니다</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stages','stages-3','인허가','구청 협의와 서류를 저희가 맡습니다','<p>구청 협의와 서류를 저희가 맡습니다</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stages','stages-4','실시설계','시공사가 견적을 낼 수 있는 도면을 그립니다','<p>시공사가 견적을 낼 수 있는 도면을 그립니다</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stages','stages-5','시공과 감리','현장을 확인하고 매주 사진으로 알려 드립니다','<p>현장을 확인하고 매주 사진으로 알려 드립니다</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('stages-1','stages-months','2'),
 ('stages-2','stages-months','3'),
 ('stages-3','stages-months','2'),
 ('stages-4','stages-months','3'),
 ('stages-5','stages-months','8'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='stages' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('prepare','의뢰 준비','처음 연락할 때 있으면 좋은 것을 제목과 요약으로 적습니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('prepare','prepare-1','땅의 주소','아직 사기 전이어도 됩니다. 지을 수 있는 크기를 먼저 봐 드립니다.','<p>아직 사기 전이어도 됩니다. 지을 수 있는 크기를 먼저 봐 드립니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('prepare','prepare-2','쓸 수 있는 전체 예산','공사비, 설계비, 세금을 나눠 어디까지 가능한지 말씀드립니다.','<p>공사비, 설계비, 세금을 나눠 어디까지 가능한지 말씀드립니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('prepare','prepare-3','지금 집에서 불편한 점','원하는 모습보다 불편한 점이 설계에 더 큰 도움이 됩니다.','<p>원하는 모습보다 불편한 점이 설계에 더 큰 도움이 됩니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO forms(id,slug,title,description,kind,fields_json,consent_text,enabled,created_at,updated_at) VALUES('consultation','consultation','설계 의뢰','읽어 보고 사흘 안에 전화드립니다. 모르는 항목은 비워 두셔도 됩니다.','consultation','[{"key":"name","label":"이름","type":"text","required":true},{"key":"phone","label":"전화번호","type":"tel","required":true},{"key":"building","label":"짓고 싶은 건물","type":"select","required":true,"options":["단독주택","상가주택","사무실이나 상가","공공건축","그 밖의 건물"]},{"key":"budget","label":"전체 예산","type":"select","required":false,"options":["3억 원 미만","3억 원에서 5억 원","5억 원에서 10억 원","10억 원 이상"]},{"key":"land","label":"땅의 주소","type":"text","required":false},{"key":"start","label":"짓고 싶은 때","type":"select","required":false,"options":["1년 안","2년 안","아직 정하지 않았습니다"]},{"key":"message","label":"지금 집에서 불편한 점","type":"textarea","required":false}]','이름, 전화번호, 의뢰 내용을 설계 상담에 사용하는 데 동의합니다.',1,unixepoch()*1000,unixepoch()*1000);
