CREATE INDEX idx_public_posts_order ON posts(board,display_order,id) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
CREATE INDEX idx_public_posts_recent ON posts(board,created_at DESC,id DESC) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
UPDATE site_settings SET setting_value='["dashboard","users","posts","media","settings","modules","audit","forms"]' WHERE setting_key='enabled_modules';
CREATE INDEX idx_rsvp_recent ON form_submissions(form_id,created_at DESC,id,status);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('wedding','예식 정보','첫 번째 글의 제목·본문(인사말)·대표 이미지와 아래 입력 항목이 청첩장에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,placeholder,sort_order,created_at,updated_at) VALUES
 ('wedding-groom','wedding','groom','신랑 이름','text',1,'김도윤',0,unixepoch()*1000,unixepoch()*1000),
 ('wedding-groom-parents','wedding','groom_parents','신랑 혼주','text',0,'김정훈 · 박미영의 아들',1,unixepoch()*1000,unixepoch()*1000),
 ('wedding-bride','wedding','bride','신부 이름','text',1,'이서아',2,unixepoch()*1000,unixepoch()*1000),
 ('wedding-bride-parents','wedding','bride_parents','신부 혼주','text',0,'이상철 · 최은희의 딸',3,unixepoch()*1000,unixepoch()*1000),
 ('wedding-date','wedding','date','예식 날짜','date',1,'',4,unixepoch()*1000,unixepoch()*1000),
 ('wedding-time','wedding','time','예식 시간','text',1,'오후 2시',5,unixepoch()*1000,unixepoch()*1000),
 ('wedding-venue','wedding','venue','예식장','text',1,'조립컨벤션',6,unixepoch()*1000,unixepoch()*1000),
 ('wedding-hall','wedding','hall','홀','text',0,'3층 가든홀',7,unixepoch()*1000,unixepoch()*1000),
 ('wedding-address','wedding','address','주소','text',1,'',8,unixepoch()*1000,unixepoch()*1000),
 ('wedding-phone','wedding','phone','예식장 전화번호','text',0,'02-000-0000',9,unixepoch()*1000,unixepoch()*1000),
 ('wedding-naver-map','wedding','naver_map','네이버 지도 주소','url',0,'https://map.naver.com/',10,unixepoch()*1000,unixepoch()*1000),
 ('wedding-kakao-map','wedding','kakao_map','카카오맵 주소','url',0,'https://map.kakao.com/',11,unixepoch()*1000,unixepoch()*1000),
 ('wedding-transport','wedding','transport','교통·주차 안내','textarea',0,'',12,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES('wedding','invitation','도윤 그리고 서아','2027년 5월 15일 토요일 오후 2시, 조립컨벤션 3층 가든홀','<p>봄의 끝자락에서 저희 두 사람이 한 걸음을 함께 내딛습니다.</p><p>서로의 오늘을 아끼며 살아가겠습니다.<br>귀한 걸음 하시어 축복해 주시면 더없는 기쁨으로 간직하겠습니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,f.id,CASE f.field_key
 WHEN 'groom' THEN '김도윤' WHEN 'groom_parents' THEN '김정훈 · 박미영의 아들'
 WHEN 'bride' THEN '이서아' WHEN 'bride_parents' THEN '이상철 · 최은희의 딸'
 WHEN 'date' THEN '2027-05-15' WHEN 'time' THEN '오후 2시' WHEN 'venue' THEN '조립컨벤션' WHEN 'hall' THEN '3층 가든홀'
 WHEN 'address' THEN '서울특별시 성동구 왕십리로 00' WHEN 'phone' THEN '02-000-0000'
 WHEN 'naver_map' THEN 'https://map.naver.com/p/search/%EC%84%B1%EC%88%98%EC%97%AD' WHEN 'kakao_map' THEN 'https://map.kakao.com/?q=%EC%84%B1%EC%88%98%EC%97%AD'
 ELSE '지하철 2호선 성수역 3번 출구에서 걸어서 5분입니다.
버스는 성수역 정류장에서 내려 주세요.
건물 지하 주차장을 2시간 무료로 이용할 수 있습니다.' END,unixepoch()*1000
 FROM posts p JOIN board_fields f ON f.board_slug='wedding' WHERE p.board='wedding' AND p.slug='invitation';
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('gallery','갤러리','대표 이미지를 등록한 순서대로 사진 목록에 표시됩니다. 제목은 사진 설명으로 쓰입니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,body,display_order,status,published,created_at,updated_at) VALUES
 ('gallery','photo-1','부케를 든 신부','<p>부케를 든 신부</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('gallery','photo-2','숲길을 함께 걷는 두 사람','<p>숲길</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('gallery','photo-3','결혼반지를 낀 두 손','<p>반지</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('gallery','photo-4','창가에서 이마를 맞댄 두 사람','<p>창가</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('gallery','photo-5','꽃과 촛불로 꾸민 예식 테이블','<p>테이블</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('gallery','photo-6','노을 진 들판의 신부','<p>노을</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO boards(slug,name,description,default_sort,created_at,updated_at) VALUES('accounts','마음 전하실 곳','분류를 신랑측 또는 신부측으로 정하면 해당 묶음에 표시됩니다. 제목에는 받는 분을 적습니다.','display_asc',unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,placeholder,sort_order,created_at,updated_at) VALUES
 ('accounts-bank','accounts','bank','은행','text',1,'조립은행',0,unixepoch()*1000,unixepoch()*1000),
 ('accounts-number','accounts','number','계좌번호','text',1,'000-000000-00000',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,category,title,body,display_order,status,published,created_at,updated_at) VALUES
 ('accounts','groom','신랑측','신랑 김도윤','<p>신랑</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('accounts','groom-father','신랑측','아버지 김정훈','<p>신랑 아버지</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('accounts','bride','신부측','신부 이서아','<p>신부</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('accounts','bride-mother','신부측','어머니 최은희','<p>신부 어머니</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,f.id,CASE f.field_key WHEN 'bank' THEN '조립은행' ELSE '000-000000-0000'||p.display_order END,unixepoch()*1000
 FROM posts p JOIN board_fields f ON f.board_slug='accounts' WHERE p.board='accounts';
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,write_access,approval_policy,captcha_enabled,posts_per_page,created_at,updated_at) VALUES('guestbook','방명록','하객이 이름과 축하 메시지를 남깁니다. 제목은 작성자 이름입니다. 부적절한 글은 이 게시판에서 삭제하세요.','created_desc',0,'public','none',1,10,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,published_at,guest_name,approval_status,created_at,updated_at) VALUES
 ('guestbook','message-1','지현','두 사람 정말 축하해! 서로 아끼는 모습 오래오래 보여 줘.','<p>두 사람 정말 축하해! 서로 아끼는 모습 오래오래 보여 줘.</p>',0,'published',1,unixepoch()*1000-86400000,'지현','approved',unixepoch()*1000-86400000,unixepoch()*1000-86400000),
 ('guestbook','message-2','민호 선배','도윤아 결혼 축하한다. 행복하게 잘 살아라.','<p>도윤아 결혼 축하한다. 행복하게 잘 살아라.</p>',0,'published',1,unixepoch()*1000,'민호 선배','approved',unixepoch()*1000,unixepoch()*1000);
INSERT INTO forms(id,slug,title,description,kind,fields_json,consent_text,enabled,created_at,updated_at) VALUES('rsvp','rsvp','참석 여부','식사와 자리를 준비할 수 있도록 참석 여부를 알려 주세요.','event','[{"key":"name","label":"성함","type":"text","required":true},{"key":"side","label":"구분","type":"select","required":true,"options":["신랑측","신부측"]},{"key":"attend","label":"참석 여부","type":"select","required":true,"options":["참석합니다","참석이 어렵습니다"]},{"key":"guests","label":"본인 포함 인원","type":"select","required":true,"options":["1명","2명","3명","4명","5명 이상"]},{"key":"meal","label":"식사","type":"select","required":true,"options":["식사합니다","식사하지 않습니다","미정"]}]','성함과 참석 여부는 신랑·신부가 예식 준비에만 사용하고 예식이 끝나면 삭제합니다. 이에 동의합니다.',1,unixepoch()*1000,unixepoch()*1000);
