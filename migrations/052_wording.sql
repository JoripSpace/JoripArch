-- 원래 문구 그대로인 글과 안내만 다듬는다. 직접 고친 내용은 바꾸지 않는다.
UPDATE boards SET description='맨 위 글의 전화번호, 주소, 이메일과 업무 시간이 홈페이지 아래에 표시됩니다.' WHERE slug='info' AND description='첫 번째 글의 전화번호, 주소, 이메일과 업무 시간이 홈페이지 아래에 표시됩니다.';
UPDATE boards SET description='연락할 때 있으면 좋은 것을 제목과 요약으로 적습니다.' WHERE slug='prepare' AND description='처음 연락할 때 있으면 좋은 것을 제목과 요약으로 적습니다.';
