export default {
	install(app) {
		const util = {
			//접수자, 상담자, 담당의 id로 이름 가져오기
			//val: 아이디 or 라이선스, val2: tempObj 필드명, tempObj: 목록데이터
			toIdName(val, val2, tempObj) {
				let rtnObj = { xur_name: '선택안함', bdt_docname: '선택안함' };
				if (val == '') return rtnObj;
				tempObj.forEach(obj => {
					if (val == obj[val2]) rtnObj = obj;
				});

				return rtnObj;
			},
			toTime(val) {
				return val.substring(0, 2) + ':' + val.substring(2, 4);
			},
			toKoreaTime(val) {
				let time = val.substring(11, 16);
				let hour = time.substring(0, 2);
				let second = time.substring(3, 5);

				let period = '오전 ';

				if (Number(hour) > 12) {
					hour -= 12;
					period = '오후 ';
				}

				return period + String(hour).padStart(2, '0') + ':' + second;
			},
			toContent(val) {
				return val.replaceAll('\r\n', '<br>');
			},
			toDateCut(val) {
				if (val === '' || !val) return '';
				return val.substring(2, 4) + '.' + val.substring(4, 6) + '.' + val.substring(6, 8);
			},
			toDate(val) {
				if (val === '' || !val) return '';
				return val.substring(0, 4) + '.' + val.substring(4, 6) + '.' + val.substring(6, 8);
			},
			toMonth(val) {
				return val.substring(0, 4) + '.' + val.substring(4, 6);
			},
			toDashDate(val) {
				return val.substring(0, 4) + '-' + val.substring(4, 6) + '-' + val.substring(6, 8);
			},
			toDateTime(val) {
				return val.substring(4, 6) + '.' + val.substring(6, 8) + ' ' + val.substring(8, 10) + ':' + val.substring(10, 12);
			},
			toMemoTime(val) {
				return val.substring(8, 10) + ':' + val.substring(10, 12);
			},
			toJumin(val) {
				return val.substring(0, 6) + '-' + val.substring(6, 13);
			},
			toPhone(val) {
				return val.substring(0, 3) + '-' + val.substring(3, 7) + '-' + val.substring(7, 11);
			},
			toGender(val) {
				if (val == '') return '';
				else if (val == 'M') return '남';

				return '여';
			},
			toVisitType(val) {
				if (val == 'first') return '초진';

				return '재진';
			},
			//초/재진
			toJinKind(val) {
				if (val == '0') return '신환';
				else if (val == '1') return '과초';
				else if (val == '2') return '초진';
				else if (val == '3') return '검초';
				else if (val == '5') return '재진';
				else if (val == '6') return '물리';
				else if (val == '7') return '가족';
				else if (val == '8') return '대리';
				else if (val == '9') return '검재';
			},
			//카드종류
			toCardGubun(val) {
				if (val == '01') return '비씨카드';
				else if (val == '02') return '국민카드';
				else if (val == '03') return '하나카드(구 외환)';
				else if (val == '04') return '삼성카드';
				else if (val == '05') return '신한카드';
				else if (val == '09') return '현대카드';
				else if (val == '10') return '롯데카드';
				else if (val == '12') return '농협카드';
				else if (val == '13') return '하나카드';
			},
			toPaymentType(val) {
				if (val == 'cash') return '현금';
				else if (val == 'card') return '카드';
				else if (val == 'bank') return '통장';
			},
			//주야공
			toJinTime(val) {
				if (val == '1') return '주간';
				else if (val == '2') return '야간';
				else if (val == '3') return '공휴';
			},
			toGubun(val) {
				val = val.trim();
				if (val == 'reserve') return '예약';
				else if (val == 'counsel') return '상담';
				else if (val == 'treatement') return '진료';

				return val;
			},
			fnDecodeURI(str) {
				if (str != undefined) {
					str = str.replace(/%21/g, '!');
					str = str.replace(/%22/g, '"');
					str = str.replace(/%23/g, '#');
					str = str.replace(/%24/g, '$');
					//str = str.replace(/%25/g, "%");
					str = str.replace(/%26/g, '&');
					str = str.replace(/%2A/g, '*');
					str = str.replace(/%2B/g, '+');
					str = str.replace(/%2C/g, ',');
					str = str.replace(/%2D/g, '-');
					str = str.replace(/%2E/g, '.');
					str = str.replace(/%3D/g, '=');

					str = str.replace(/%3A/g, ':');
					str = str.replace(/%3B/g, ';');

					str = str.replace(/%5B/g, '[');
					str = str.replace(/%5D/g, ']');

					str = str.replace(/%3F/g, '?');

					try {
						return decodeURI(str);
					} catch (error) {
						return str;
					}
				} else {
					return '';
				}
			},
			comma(str) {
				str = String(str);
				return str.replace(/(\d)(?=(?:\d{3})+(?!\d))/g, '$1,');
			},
			toStrBr(str) {
				try {
					return str.replace(/\n/g, '<br />').replace(/\\r\\n/g, '<br />');
				} catch (error) {
					return str;
				}
			},
			toDayTitle(val) {
				if (val == 0) return '일';
				else if (val == 1) return '월';
				else if (val == 2) return '화';
				else if (val == 3) return '수';
				else if (val == 4) return '목';
				else if (val == 5) return '금';
				else if (val == 6) return '토';
			},
			toStatus(val) {
				if (val == 'progress') return '진행중';
				else if (val == 'partial') return '부분결제';
				else if (val == 'complete') return '결제완료';
				else if (val == 'cancel') return '결제취소';
				else if (val == 'fail') return '결제실패';
			},
			toCidStatus(val) {
				if (val == '') return '통화대기';
				else if (val == '1') return '상담중';
				else if (val == '9') return '완료';
			},
			toPath(obj, channel) {
				try {
					let rtnObj = obj.find(ob => {
						return ob.idx == channel;
					});

					return rtnObj.name;
				} catch (error) {
					return '';
				}
			},
			toTherapist(obj, id) {
				try {
					let rtnObj = obj.find(ob => {
						return ob.xur_id == id;
					});
					if (id === '') return '미선택';
					return rtnObj.xur_name;
				} catch (error) {
					return '';
				}
			},
			toTherapistId(obj, name) {
				try {
					let rtnObj = obj.find(ob => {
						return ob.xur_name == name;
					});
					if (name === '미선택') return '';
					return rtnObj.xur_id;
				} catch (error) {
					return '';
				}
			},
			toCounselor(obj, id) {
				try {
					let rtnObj = obj.find(ob => {
						return ob.xur_id == id;
					});
					if (id === '') return '미선택';
					return rtnObj.xur_name;
				} catch (error) {
					return '';
				}
			},
			toCounselorId(obj, name) {
				try {
					let rtnObj = obj.find(ob => {
						return ob.xur_name == name;
					});
					if (name === '미선택') return '';
					return rtnObj.xur_id;
				} catch (error) {
					return '';
				}
			},
			toDoctor(obj, id) {
				try {
					let rtnObj = obj.find(ob => {
						return ob.bdt_license == id;
					});
					if (id === '') return '미선택';
					return rtnObj.bdt_docname;
				} catch (error) {
					return '';
				}
			},
			toDoctorId(obj, name) {
				try {
					let rtnObj = obj.find(ob => {
						return ob.bdt_docname == name;
					});
					if (name === '미선택') return '';
					return rtnObj.bdt_license;
				} catch (error) {
					return '';
				}
			},
			toItem(obj, idx) {
				try {
					let rtnObj = obj.find(ob => {
						return ob.idx == idx;
					});

					return rtnObj.name;
				} catch (error) {
					return '';
				}
			},
			toWeekday(val) {
				switch (val) {
					case '1':
						return '일요일';
						break;
					case '2':
						return '월요일';
						break;
					case '3':
						return '화요일';
						break;
					case '4':
						return '수요일';
						break;
					case '5':
						return '목요일';
						break;
					case '6':
						return '금요일';
						break;
					case '7':
						return '토요일';
						break;
				}
			},
		};

		app.provide('stringUtil', util);
	},
};
