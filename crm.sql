drop table crm_setting




--세팅정보
CREATE TABLE crm_setting
(
  "setting_idx"       unsigned integer NOT NULL DEFAULT autoincrement,
  "dashboard_type"       VARCHAR(20) DEFAULT '',
  "open_time_monday"     VARCHAR(4)  DEFAULT '',
  "close_time_monday"    VARCHAR(4)  DEFAULT '',
  "open_time_tuesday"    VARCHAR(4)  DEFAULT '',
  "close_time_tuesday"   VARCHAR(4)  DEFAULT '',
  "open_time_wednesday"  VARCHAR(4)  DEFAULT '',
  "close_time_wednesday" VARCHAR(4)  DEFAULT '',
  "open_time_thursday"   VARCHAR(4)  DEFAULT '',
  "close_time_thursday"  VARCHAR(4)  DEFAULT '',
  "open_time_friday"     VARCHAR(4)  DEFAULT '',
  "close_time_friday"    VARCHAR(4)  DEFAULT '',
  "open_time_saturday"   VARCHAR(4)  DEFAULT '',
  "close_time_saturday"  VARCHAR(4)  DEFAULT '',
  "open_time_sunday"     VARCHAR(4)  DEFAULT '',
  "close_time_sunday"    VARCHAR(4)  DEFAULT '',
  "lunch_start_time"     VARCHAR(4)  DEFAULT '',
  "lunch_end_time"       VARCHAR(4)  DEFAULT '',
  "online_reserve_yn"	   VARCHAR(1)  DEFAULT 'N',
  "sms_member_id"        VARCHAR(50)  DEFAULT '',
  "sms_send_number"      VARCHAR(50)  DEFAULT '',
  "sms_use_yn"	         VARCHAR(1)  DEFAULT 'N',
  "sms_kakao_hospitalCode"        VARCHAR(50)  DEFAULT '',
  "sms_kakao_use_yn"	            VARCHAR(1)  DEFAULT 'N',
  "sms_kakao_send_number"           VARCHAR(50)  DEFAULT '',
  "status_setcolor_use_yn"	        VARCHAR(1)  DEFAULT 'N',
  "status_setcolor_change_use_yn"	  VARCHAR(1)  DEFAULT 'N',
  "status_first_background_color"   VARCHAR(20) DEFAULT '',
  "status_first_color"              VARCHAR(20) DEFAULT '',
  "status_re_background_color"      VARCHAR(20) DEFAULT '',
  "status_re_color"                 VARCHAR(20) DEFAULT '',
  "modify_date"          VARCHAR(12) NULL,
  "modify_id"            VARCHAR(20) NULL,
  PRIMARY KEY ("setting_idx")
);

INSERT INTO crm_setting("dashboard_type") VALUES ('operation_schedule')

--부서
CREATE TABLE crm_department
(
  "department_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "department_name"     VARCHAR(50) NOT NULL,
  "department_number"   INT         NOT NULL,
  "online_reserve_yn"   VARCHAR(1) NULL DEFAULT 'N',
  "receipt_default_yn"  VARCHAR(1) NULL DEFAULT 'N',
  "manless_reserve_yn"  VARCHAR(1) NULL DEFAULT 'N',
  "sort"                INT         NULL DEFAULT 0,
  "use_yn"              VARCHAR(1) NULL DEFAULT 'Y',
  "del_yn"              VARCHAR(1) NULL DEFAULT 'N',
  "write_date"          VARCHAR(12) NULL,
  "write_id"            VARCHAR(20) NULL,
  "modify_date"         VARCHAR(12) NULL,
  "modify_id"           VARCHAR(20) NULL,
  "del_date"            VARCHAR(12) NULL,
  "del_id"              VARCHAR(20) NULL,
  PRIMARY KEY ("department_idx")
);

--시술스케쥴 휴진
CREATE TABLE crm_operation_schedule_closed
(
  "operation_schedule_closed_idx" unsigned integer NOT NULL DEFAULT autoincrement,
  "department_idx"                unsigned integer NOT NULL,
  "department_number"             unsigned integer NOT NULL,
  "schedule_date"                 VARCHAR(8)  NULL,
  "schedule_time"                 VARCHAR(4)  NULL,
  "write_date"                    VARCHAR(12) NULL,
  "write_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("operation_schedule_closed_idx")
);

--진료항목(대분류)
CREATE TABLE crm_treatement_item
(
  "treatement_item_idx"     unsigned integer NOT NULL DEFAULT autoincrement,
  "code"                    VARCHAR(50) NULL,
  "name"                    VARCHAR(50) NULL,
  "sort"                    INT         NULL DEFAULT 0,
  "use_yn"                  VARCHAR(1)  NULL DEFAULT 'Y',
  "del_yn"                  VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"              VARCHAR(12) NULL,
  "write_id"                VARCHAR(20) NULL,
  "modify_date"             VARCHAR(12) NULL,
  "modify_id"               VARCHAR(20) NULL,
  "del_date"                VARCHAR(12) NULL,
  "del_id"                  VARCHAR(20) NULL,
  PRIMARY KEY ("treatement_item_idx")
);

--진료항목(소분류)
CREATE TABLE crm_treatement_item_detail
(
  "treatement_item_detail_idx"  unsigned integer NOT NULL DEFAULT autoincrement,
  "treatement_item_idx"         unsigned integer NOT NULL,
  "code"                        VARCHAR(50) NULL,
  "name"                        VARCHAR(50) NULL,
  "price"                       INT         NULL DEFAULT 0,
  "sale_price"                  INT         NULL DEFAULT 0,
  "item_count"                  INT         NULL DEFAULT 1,
  "sort"                        INT         NULL DEFAULT 0,
  "use_yn"                      VARCHAR(1)  NULL DEFAULT 'Y',
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("treatement_item_detail_idx")
);

--시술스케줄 예약
CREATE TABLE crm_operation_schedule
(
  "operation_schedule_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "status_idx"                  unsigned integer NOT NULL,
  "department_idx"              unsigned integer NOT NULL,
  "department_number"           unsigned integer NOT NULL,
  "setcolor_idx"                unsigned integer NOT NULL,
  "schedule_date"               VARCHAR(8)  NULL,
  "schedule_time"               VARCHAR(4)  NULL,
  "treatement_time"             VARCHAR(5)  NULL,
  "ptno"                        VARCHAR(15)  NULL,
  "receptionist_id"             VARCHAR(20)  NULL,
  "counselor_id"                VARCHAR(20)  NULL,
  "doctor_id"                   VARCHAR(20)  NULL,
  "visit_type"                  VARCHAR(5)  NULL,
  "sms_send_check"              VARCHAR(1)  NULL,
  "reserve_memo"                VARCHAR(5000)  NULL,
  "reserve_type"                VARCHAR(20)  NULL,
  "rev_bookingkey"              VARCHAR(50)  NULL,
  "rev_reservationkey"          VARCHAR(50)  NULL,
  "cancel_memo"                 VARCHAR(5000)  NULL,
  "item_arr"                    VARCHAR(5000)  NULL,
  "sms_reversed_id"             VARCHAR(500) NULL,
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("operation_schedule_idx")
);

--시술스케줄 예약 진료항목
CREATE TABLE crm_operation_schedule_relation
(
  "operation_schedule_item_idx"     unsigned integer NOT NULL DEFAULT autoincrement,
  "operation_schedule_idx"          unsigned integer NOT NULL,
  "item_idx"                        unsigned integer NOT NULL,
  "item_detail_idx"                 unsigned integer NOT NULL,
  PRIMARY KEY ("operation_schedule_item_idx")
);

--시술스케줄 상태
CREATE TABLE crm_operation_schedule_status
(
  "status_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "name"            VARCHAR(50) NULL,
  "background_color" VARCHAR(20) NULL,
  "color"           VARCHAR(20) NULL,
  "sort"            INT         NULL DEFAULT 0,
  "use_yn"          VARCHAR(1)  NULL DEFAULT 'Y',
  "del_yn"          VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"      VARCHAR(12) NULL,
  "write_id"        VARCHAR(20) NULL,
  "modify_date"     VARCHAR(12) NULL,
  "modify_id"       VARCHAR(20) NULL,
  "del_date"        VARCHAR(12) NULL,
  "del_id"          VARCHAR(20) NULL,
  PRIMARY KEY ("status_idx")
);


--진료상담
CREATE TABLE crm_treatement_counsel
(
  "counsel_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "counsel_date"               VARCHAR(8)  NULL,
  "ptno"                        VARCHAR(15)  NULL,
  "receptionist_id"             VARCHAR(20)  NULL,
  "counselor_id"                VARCHAR(20)  NULL,
  "doctor_id"                   VARCHAR(20)  NULL,
  "counsel_memo"                VARCHAR(5000)  NULL,
  "item_arr"                    VARCHAR(100)  NULL,
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("counsel_idx")
);

--상담 진료항목
CREATE TABLE crm_treatement_counsel_item_relation
(
  "counsel_item_idx"     unsigned integer NOT NULL DEFAULT autoincrement,
  "counsel_idx"          unsigned integer NOT NULL,
  "item_idx"                        unsigned integer NOT NULL,
  "item_detail_idx"                 unsigned integer NOT NULL,
  PRIMARY KEY ("counsel_item_idx")
);

--진료
CREATE TABLE crm_treatement
(
  "treatement_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "treatement_date"             VARCHAR(8)  NULL,
  "ptno"                        VARCHAR(15)  NULL,
  "receptionist_id"             VARCHAR(20)  NULL,
  "counselor_id"                VARCHAR(20)  NULL,
  "doctor_id"                   VARCHAR(20)  NULL,
  "treatement_memo"             VARCHAR(5000)  NULL,
  "item_arr"                    VARCHAR(100)  NULL,
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("treatement_idx")
);

--진료 진료항목
CREATE TABLE crm_treatement_item_relation
(
  "treatement_item_idx"     unsigned integer NOT NULL DEFAULT autoincrement,
  "treatement_idx"          unsigned integer NOT NULL,
  "item_idx"                unsigned integer NOT NULL,
  "item_detail_idx"         unsigned integer NOT NULL,
  "payment_detail_idx"      unsigned integer NOT NULL,
  PRIMARY KEY ("treatement_item_idx")
);

--메모
CREATE TABLE crm_memo
(
  "memo_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "notice_yn"                   VARCHAR(1)  NULL DEFAULT 'N',
  "memo"                        VARCHAR(5000)  NULL,
  "memo_date"                   VARCHAR(8)  NULL,
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "write_name"                  VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("memo_idx")
);

--수납
--status: progress(진행중), complete(결제완료),  fail(결제실패), cancel(결제취소)
CREATE TABLE crm_treatement_payment
(
  "payment_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "payment_date"                VARCHAR(8)  NULL,
  "ptno"                        VARCHAR(15)  NULL,
  "charge_price"                INT  NULL,
  "sale_price"                  INT  NULL,
  "sale_after_price"            INT  NULL,
  "payment_price"               INT  NULL,
  "unpaid_price"                INT  NULL,
  "unpaid_payment_price"        INT  NULL,
  "card_price"                  INT  NULL,
  "card_gubun"                  VARCHAR(20)  NULL,
  "card_installment_period"     INT  NULL,
  "cash_price"                  INT  NULL,
  "cash_transfer_price"         INT  NULL,
  "cash_receipt_price"          INT  NULL,
  "cash_receipt_yn"             VARCHAR(1)  NULL,
  "payment_memo"                VARCHAR(5000)  NULL,
  "status"                      VARCHAR(10)  NULL,  
  "payment_time"                VARCHAR(30)  NULL,
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("payment_idx")
);

--수납 미수급 처리 로그
CREATE TABLE crm_treatement_payment_unpaid_log
(
  "log_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "payment_idx"                 INT  NULL,
  "payment_price"               INT  NULL,
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("payment_idx")
);

--수납 세부내역
CREATE TABLE crm_treatement_payment_detail
(
  "payment_detail_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "payment_idx"             unsigned integer NOT NULL,
  "payment_date"                VARCHAR(8)  NULL,
  "ptno"                        VARCHAR(15)  NULL,
  "receptionist_id"             VARCHAR(20)  NULL,
  "counselor_id"                VARCHAR(20)  NULL,
  "doctor_id"                   VARCHAR(20)  NULL,
  "item_idx"                    INT  NULL,
  "item_name"                   VARCHAR(50)  NULL,
  "item_detail_idx"             INT  NULL,
  "item_name_detail"            VARCHAR(50)  NULL,
  "item_count"                  INT  NULL,
  "item_complete_count"         INT  NULL,
  "tax_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "charge_price"                INT  NULL,
  "sale_price"                  INT  NULL,
  "sale_after_price"            INT  NULL,
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("payment_detail_idx")
);

--문자 발송
CREATE TABLE crm_send_sms
(
  "sms_idx"                 unsigned integer NOT NULL DEFAULT autoincrement,
  "action"                      VARCHAR(10)  NULL,
  "send_time"                   VARCHAR(4)  NULL,
  "sent_ago_day"                VARCHAR(2)  NULL,
  "sms_message"                 VARCHAR(5000)  NULL,
  "use_yn"                      VARCHAR(1)  NULL DEFAULT 'Y',
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("sms_idx")
);

--문자 발송 로그
CREATE TABLE crm_send_sms_log
(
  "log_idx"                   unsigned integer NOT NULL DEFAULT autoincrement,
  "reserved_id"                 VARCHAR(20)  NULL,
  "status"                      VARCHAR(10)  NULL,  
  "send_datetime"               VARCHAR(30)  NULL,
  "sms_message"                 VARCHAR(5000)  NULL,
  "receive_phone"               VARCHAR(20)  NULL,
  "receive_name"               VARCHAR(20)  NULL,
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "cancel_date"                 VARCHAR(12) NULL,
  "cancel_id"                   VARCHAR(20) NULL,
  PRIMARY KEY ("log_idx")
);

--문자 발송(상용구) 그룹
CREATE TABLE crm_send_sms_boilerplate_group
(
  "sms_boilerplate_group_idx"   unsigned integer NOT NULL DEFAULT autoincrement,
  "group_title"                 VARCHAR(100)  NULL,
  "use_yn"                      VARCHAR(1)  NULL DEFAULT 'Y',
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("sms_boilerplate_group_idx")
);

--문자 발송(상용구)
CREATE TABLE crm_send_sms_boilerplate
(
  "sms_boilerplate_idx"         unsigned integer NOT NULL DEFAULT autoincrement,
  "sms_title"                   VARCHAR(100)  NULL,
  "sms_message"                 VARCHAR(5000)  NULL,
  "use_yn"                      VARCHAR(1)  NULL DEFAULT 'Y',
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("sms_boilerplate_idx")
);

--문자 발송(상용구) 로그
CREATE TABLE crm_send_sms_boilerplate_log
(
  "log_idx"                   unsigned integer NOT NULL DEFAULT autoincrement,
  "reserved_id"                 VARCHAR(20)  NULL,
  "status"                      VARCHAR(10)  NULL,  
  "send_datetime"               VARCHAR(30)  NULL,
  "sms_message"                 VARCHAR(5000)  NULL,
  "receive_phone"               VARCHAR(20)  NULL,
  "receive_name"               VARCHAR(20)  NULL,
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "cancel_date"                 VARCHAR(12) NULL,
  "cancel_id"                   VARCHAR(20) NULL,
  PRIMARY KEY ("log_idx")
);

--카카오메시지 발송
CREATE TABLE crm_send_kakao
(
  "kakao_idx"                 unsigned integer NOT NULL DEFAULT autoincrement,
  "action"                      VARCHAR(10)  NULL,
  "send_time"                   VARCHAR(4)  NULL,
  "sent_ago_day"                VARCHAR(2)  NULL,
  "template_code"                VARCHAR(100)  NULL,
  "template_message"             VARCHAR(5000)  NULL,
  "use_yn"                      VARCHAR(1)  NULL DEFAULT 'Y',
  "del_yn"                      VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "modify_date"                 VARCHAR(12) NULL,
  "modify_id"                   VARCHAR(20) NULL,
  "del_date"                    VARCHAR(12) NULL,
  "del_id"                      VARCHAR(20) NULL,
  PRIMARY KEY ("kakao_idx")
);

----카카오메시지 발송 로그
CREATE TABLE crm_send_kakao_log
(
  "log_idx"                   unsigned integer NOT NULL DEFAULT autoincrement,
  "group_id"                 VARCHAR(20)  NULL,
  "status"                      VARCHAR(10)  NULL,  
  "send_datetime"               VARCHAR(30)  NULL,
  "message"                 VARCHAR(5000)  NULL,
  "receive_phone"               VARCHAR(20)  NULL,
  "receive_name"               VARCHAR(20)  NULL,
  "write_date"                  VARCHAR(12) NULL,
  "write_id"                    VARCHAR(20) NULL,
  "cancel_date"                 VARCHAR(12) NULL,
  "cancel_id"                   VARCHAR(20) NULL,
  PRIMARY KEY ("log_idx")
);

/* 카카오 브랜드메세지 템플릿 */
CREATE TABLE "DBA"."kakao_brand"
(
	"rkb_code"  	  		integer        NOT NULL DEFAULT autoincrement, // 코드일련번호
	"rkb_title"    			varchar(120)   NOT NULL,              // 템플릿 제목
	"rkb_contents"  		varchar(1300)  NOT NULL,              // 템플릿 contents
	"rkb_templateCode"  varchar(100)   NOT NULL,              // 펨플릿 코드
	"rkb_add_title"    	varchar(100)       NULL,              // 부가 제목
	"rkb_add_contents"  varchar(200)       NULL,              // 부가 내용
	"rkb_word"          varchar(100)       NULL,              // 템플릿 예약어
	"rkb_type"          char(4)            NULL,              // 유형 -  U_FT: 텍스트형
                                                            //	       U_FI: 이미지형
                                                            //	       U_FW: 와이드 이미지형
                                                            //	       U_FL: 와이드 아이템 리스트형
                                                            //	       U_FC: 캐러셀 피드형
                                                            //	       U_FP: 프리미엄 비디오형
                                                            //	       U_FM: 커머스형
                                                            //	       U_FA: 캐러셀 커머스형
  "rkb_btn_title"    	varchar(40)        NULL,              // 버턴 제목
	"rkb_btn_url"       varchar(200)       NULL,              // 버턴 url
	"rkb_img_link"      varchar(200)       NULL,              // 템플릿 이미지 클릭시 주소
  "rkb_img_url"       varchar(200)       NULL,              // 템플릿 이미지 저장주소
  "rkb_channel"       char(1)            NULL DEFAULT 'N',  // 채녈버턴 유무
	"rkb_use"          char(1)            NULL DEFAULT 'Y',  // 사용유무(Y/N)
	PRIMARY KEY ("rkb_code")
)

--온라인예약
CREATE TABLE revpt_naver
(
   "rev_seq"             integer   NOT NULL DEFAULT autoincrement,
   "rev_reservationkey"  varchar(50) NOT NULL,  
   "rev_bookingkey"      varchar(50) NOT NULL,  
   "rev_datetime"        varchar(30) NOT NULL,  
   "rev_name"            varchar(40) NOT NULL,  
   "rev_phone"           varchar(20) NOT NULL, 
   "rev_state"           varchar(15) NOT NULL,  
                                                
   "rev_naveruserid"     varchar(50) NOT NULL,  
   "rev_bookingtype"     varchar(20) NOT NULL,  
   "rev_platformtype"    varchar(20) NOT NULL, 

   "rev_cancelleddesc"   varchar(200)    NULL,  
   "rev_email"           varchar(50)     NULL, 
   "rev_userrequest"     varchar(50)     NULL,
   "rev_prebookingkey"   varchar(50)     NULL,  
   "rev_visitorname"     varchar(40)     NULL, 
   "rev_visitorphone"    varchar(20)     NULL,  
   "rev_resno"           varchar(13)     NULL,  

   "rev_customformdata"  varchar(50)     NULL,  
   "rev_itemoptions"     varchar(50)     NULL, 

   "rev_ptno"            varchar(15)     NULL,  
   "rev_date"            char(8)         NULL,  
   "rev_time"            char(6)         NULL, 
   "rev_confirm"         char(1)         NULL DEFAULT 'N', 
   "rev_currdate"        datetime        NULL DEFAULT current time, 
   "rev_reservationname" varchar(50)    NULL,

   "rev_period"         int NULL,
   "rev_cell"             varchar(10)   NULL,

PRIMARY KEY ("rev_seq")
)


--고객지정색 
CREATE TABLE crm_setcolor
(
  "setcolor_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "name"            VARCHAR(50) NULL,
  "background_color" VARCHAR(20) NULL,
  "color"           VARCHAR(20) NULL,
  "sort"            INT         NULL DEFAULT 0,
  "use_yn"          VARCHAR(1)  NULL DEFAULT 'Y',
  "del_yn"          VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"      VARCHAR(12) NULL,
  "write_id"        VARCHAR(20) NULL,
  "modify_date"     VARCHAR(12) NULL,
  "modify_id"       VARCHAR(20) NULL,
  "del_date"        VARCHAR(12) NULL,
  "del_id"          VARCHAR(20) NULL,
  PRIMARY KEY ("setcolor_idx")
);

--그룹관리
CREATE TABLE crm_ondoc_group
(
  "group_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "name"            VARCHAR(50) NULL,
  "del_yn"          VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"      VARCHAR(12) NULL,
  "write_id"        VARCHAR(20) NULL,
  "modify_date"     VARCHAR(12) NULL,
  "modify_id"       VARCHAR(20) NULL,
  "del_date"        VARCHAR(12) NULL,
  "del_id"          VARCHAR(20) NULL,
  PRIMARY KEY ("group_idx")
);

--그룹메뉴관계
CREATE TABLE crm_ondoc_group_menu_relation
(
  "group_menu_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "group_idx"            unsigned integer NOT NULL,
  "menu_code"            VARCHAR(50) NULL,
  "del_yn"          VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"      VARCHAR(12) NULL,
  "write_id"        VARCHAR(20) NULL,
  "del_date"        VARCHAR(12) NULL,
  "del_id"          VARCHAR(20) NULL,
  PRIMARY KEY ("group_menu_idx")
);

--사용자(접수자/상담자)관계
CREATE TABLE crm_usrmngr_select_relation
(
  "select_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "gubun"           VARCHAR(50) NULL,
  "usrmngr_id"      VARCHAR(10) NULL,
  "del_yn"          VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"      VARCHAR(12) NULL,
  "write_id"        VARCHAR(20) NULL,
  "del_date"        VARCHAR(12) NULL,
  "del_id"          VARCHAR(20) NULL,
  PRIMARY KEY ("group_menu_idx")
);

--사용자그룹관계
CREATE TABLE crm_usrmngr_group_relation
(
  "user_group_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "xur_id"            VARCHAR(10) NULL,
  "group_idx"            unsigned integer NOT NULL,
  "del_yn"          VARCHAR(1)  NULL DEFAULT 'N',
  "write_date"      VARCHAR(12) NULL,
  "write_id"        VARCHAR(20) NULL,
  "del_date"        VARCHAR(12) NULL,
  "del_id"          VARCHAR(20) NULL,
  PRIMARY KEY ("user_group_idx")
);

--무인접수 문진
CREATE TABLE crm_manless_question
(
  "question_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "question_title"     VARCHAR(50) NOT NULL,
  "question_content"   TEXT         NOT NULL,
  "sort"                INT         NULL DEFAULT 0,
  "use_yn"              VARCHAR(1) NULL DEFAULT 'Y',
  "del_yn"              VARCHAR(1) NULL DEFAULT 'N',
  "write_date"          VARCHAR(12) NULL,
  "write_id"            VARCHAR(20) NULL,
  "modify_date"         VARCHAR(12) NULL,
  "modify_id"           VARCHAR(20) NULL,
  "del_date"            VARCHAR(12) NULL,
  "del_id"              VARCHAR(20) NULL,
  PRIMARY KEY ("question_idx")
);

--무인접수 문진응답
CREATE TABLE crm_manless_question_reply
(
  "question_reply_idx"      unsigned integer NOT NULL DEFAULT autoincrement,
  "rev_seq"   INT NULL DEFAULT 0,
  "name"     VARCHAR(50) NOT NULL,
  "birth"    VARCHAR(8) NOT NULL,
  "hpno"     VARCHAR(14) NOT NULL,
  "ptno"     VARCHAR(15) NOT NULL,
  "title"    VARCHAR(200) NOT NULL,
  "reply"    TEXT NOT NULL,
  "write_date" VARCHAR(12) NULL,
  PRIMARY KEY ("question_reply_idx")
);