-- 첫 화면 캔버스에 보이는 작업 6건과 설명 글을 추가한다.
-- 처음 넣은 작업 10건이 그대로 남아 있는 사이트에만 작업을 추가하고, 직접 고친 글은 바꾸지 않는다.
WITH v(slug,title,excerpt,display_order) AS (VALUES
 ('work-11','벽을 따라 오르는 길','계단 대신 휘어진 벽을 따라 걸어 올라갑니다. 걷는 동안 천창의 빛이 조금씩 가까워집니다.',10),
 ('work-12','둥근 천창 기도실','둥근 천장 끝에 창을 둘러 시간마다 빛의 자리가 바뀝니다. 기둥은 마을 숲에서 벤 나무입니다.',11),
 ('work-13','하얀 곡선 로비','모서리를 없애 안내판 없이도 강당까지 걸어가게 했습니다. 벽과 천장이 한 면으로 이어집니다.',12),
 ('work-14','색유리 어린이집','오전에는 노란빛, 오후에는 분홍빛이 바닥에 깔립니다. 아이들은 색을 따라 방을 찾아갑니다.',13),
 ('work-15','액자 벽 식당','헌 집을 헐며 나온 나무판으로 벽을 채웠습니다. 손님이 두고 간 사진이 해마다 늘어납니다.',14),
 ('work-16','초록 타일 집','서른 해 된 집에서 욕실만 두 배로 넓혔습니다. 창 없는 방이라 거울과 조명으로 밝기를 맞췄습니다.',15))
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at)
SELECT 'works',v.slug,v.title,v.excerpt,'<p>'||v.excerpt||'</p>',v.display_order,'published',1,unixepoch()*1000,unixepoch()*1000 FROM v
WHERE (SELECT COUNT(*) FROM posts WHERE board='works')=10
 AND (SELECT COUNT(*) FROM posts WHERE board='works' AND deleted_at IS NULL AND excerpt='' AND (slug,title) IN (VALUES
 ('work-1','빛을 모으는 방'),
 ('work-2','네 식구의 계단집'),
 ('work-3','숲 쪽 식당'),
 ('work-4','흰 지붕 두 채'),
 ('work-5','콘크리트 우물'),
 ('work-6','바다 앞 마루'),
 ('work-7','긴 처마 집'),
 ('work-8','붉은 벽 도서관'),
 ('work-9','열린 계단'),
 ('work-10','마당을 지나는 길')))=10;
WITH v(slug,field_id,value_text) AS (VALUES
 ('work-11','works-place','충북 청주시'),
 ('work-11','works-use','전시장'),
 ('work-11','works-area','480㎡'),
 ('work-11','works-year','2024'),
 ('work-11','works-shape','가로 사진'),
 ('work-11','works-plan','/plan-11.svg'),
 ('work-12','works-place','강원 횡성군'),
 ('work-12','works-use','종교시설'),
 ('work-12','works-area','142㎡'),
 ('work-12','works-year','2022'),
 ('work-12','works-shape','세로 사진'),
 ('work-12','works-plan','/plan-12.svg'),
 ('work-13','works-place','경기 파주시'),
 ('work-13','works-use','문화시설'),
 ('work-13','works-area','620㎡'),
 ('work-13','works-year','2025'),
 ('work-13','works-shape','가로 사진'),
 ('work-13','works-plan','/plan-13.svg'),
 ('work-14','works-place','대전 유성구'),
 ('work-14','works-use','교육시설'),
 ('work-14','works-area','530㎡'),
 ('work-14','works-year','2023'),
 ('work-14','works-shape','세로 사진'),
 ('work-14','works-plan','/plan-14.svg'),
 ('work-15','works-place','전북 전주시'),
 ('work-15','works-use','근린생활시설'),
 ('work-15','works-area','88㎡'),
 ('work-15','works-year','2021'),
 ('work-15','works-shape','가로 사진'),
 ('work-15','works-plan','/plan-15.svg'),
 ('work-16','works-place','서울 마포구'),
 ('work-16','works-use','단독주택'),
 ('work-16','works-area','74㎡'),
 ('work-16','works-year','2024'),
 ('work-16','works-shape','세로 사진'),
 ('work-16','works-plan','/plan-16.svg'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at)
SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='works' AND p.slug=v.slug
WHERE (p.slug,p.title) IN (VALUES
 ('work-11','벽을 따라 오르는 길'),
 ('work-12','둥근 천창 기도실'),
 ('work-13','하얀 곡선 로비'),
 ('work-14','색유리 어린이집'),
 ('work-15','액자 벽 식당'),
 ('work-16','초록 타일 집'))
 AND NOT EXISTS(SELECT 1 FROM post_field_values f WHERE f.post_id=p.id AND f.field_id=v.field_id);
WITH v(slug,title,excerpt) AS (VALUES
 ('work-1','빛을 모으는 방','북쪽 벽에 세로로 긴 틈을 내어 하루 종일 고른 빛이 들어옵니다. 조명을 켜지 않아도 그림이 보입니다.'),
 ('work-2','네 식구의 계단집','계단을 집 한가운데에 두었습니다. 어느 층에 있어도 서로의 발소리와 목소리가 들립니다.'),
 ('work-3','숲 쪽 식당','세모난 창마다 다른 높이의 나무가 보입니다. 지붕의 접힌 선이 그대로 천장이 됩니다.'),
 ('work-4','흰 지붕 두 채','부모와 자녀 가족이 지붕을 나란히 두고 삽니다. 두 집 사이 마루에서 저녁을 함께 먹습니다.'),
 ('work-5','콘크리트 우물','나무 서까래가 가운데 콘크리트 고리로 모입니다. 낮에는 이 고리에서만 빛이 내려옵니다.'),
 ('work-6','바다 앞 마루','객실보다 마루를 먼저 그렸습니다. 해가 지는 방향에 맞춰 난간을 낮추고 바닥을 바다 쪽으로 넓혔습니다.'),
 ('work-7','긴 처마 집','처마를 2미터 넘게 내밀어 비 오는 날에도 바깥에 앉을 수 있습니다. 여름 해는 막고 겨울 해는 들입니다.'),
 ('work-8','붉은 벽 도서관','멀리서도 도서관인 줄 알 수 있게 서가가 있는 층만 붉게 칠했습니다. 길에서 바로 열람실로 들어갑니다.'),
 ('work-9','열린 계단','계단 뒤판을 없애 아래층까지 빛이 내려갑니다. 두 부서가 하루에 몇 번씩 이곳에서 마주칩니다.'),
 ('work-10','마당을 지나는 길','대문에서 현관까지 스무 걸음을 일부러 남겼습니다. 오래된 자작나무를 피해 디딤돌을 놓았습니다.'))
UPDATE posts SET excerpt=v.excerpt,body='<p>'||v.excerpt||'</p>',updated_at=unixepoch()*1000 FROM v
WHERE posts.board='works' AND posts.slug=v.slug AND posts.title=v.title AND posts.excerpt='' AND posts.body='<p>'||v.title||'</p>';
UPDATE boards SET description='대표 이미지가 작업 사진으로, 요약이 사진 옆 설명으로, 입력 항목이 상세 정보로 표시됩니다. 앞의 24개 글까지 나옵니다.'
WHERE slug='works' AND description='대표 이미지가 작업 사진으로, 입력 항목이 상세 정보로 표시됩니다. 앞의 24개 글까지 나옵니다.';
