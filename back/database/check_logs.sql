-- 평가 확인용: 1을 실제 시연 계정의 user_id로 바꾼다.
-- 채팅 API가 메시지를 저장한 뒤에만 결과 행이 나타난다.
SELECT
    s.user_id,
    s.id AS chat_session_id,
    m.created_at,
    m.sequence,
    m.role,
    m.message_type,
    m.content,
    m.payload_json
FROM chat_sessions AS s
JOIN chat_messages AS m ON m.chat_session_id = s.id
WHERE s.user_id = 1
ORDER BY s.id, m.sequence;
