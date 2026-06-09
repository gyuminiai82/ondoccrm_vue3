<script setup>
import { ref, inject, onMounted } from 'vue';
import { commonStore } from '@/stores/common';
import { revptCidStore } from '@/stores/revptCid';

const stringUtil = inject('stringUtil');

const storeCommon = commonStore();
const storeRevptCid = revptCidStore();
const state = ref('close');

onMounted(() => {
	console.log('====', storeCommon.refreshCidTime);
});
</script>

<template>
	<div class="cid-call-info-wrap">
		<div class="cid-section">
			<h3>통화정보입력</h3>
			<!-- <div class="cid-input-wrap">
				<table>
					<tr>
						<th>통화자</th>
						<td>
							<select name="" id="">
								<option value="">상담자</option>
							</select>
						</td>
					</tr>
					<tr>
						<th>리콜</th>
						<td>
							<input type="checkbox">
							<input type="date">
							<select name="" id="">
								<option value=""></option>
							</select>
							시
							<select name="" id="">
								<option value=""></option>
							</select>
							분
						</td>
					</tr>
					<tr>
						<th>통화메모</th>
						<td>
							 <textarea name="" id=""></textarea>
						</td>
					</tr>
				</table>
			</div> -->
		</div>
		<div class="cid-section">
			<h3>통화리스트</h3>
			<table>
				<thead>
					<tr>
						<th>통화일시</th>
						<th>통화자</th>
						<th>통화메모</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>
							ff
						</td>
						<td>
							ff
						</td>
						<td>
							ff
						</td>
					</tr>
				</tbody>
			</table>
		</div>
		<div class="cid-section">
			<h3>예약리스트</h3>
			<table>
				<thead>
					<tr>
						<th>예약일시</th>
						<th>부서</th>
						<th>진료항목</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>
							d
						</td>
						<td>
							d
						</td>
						<td>
							d
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	</div>
	
	<div class="cid-call-wrap">
		<div class="cid-popup cid-call-popup" v-if="state === 'close'" v-on:click="state = 'open'">
			<h2 class="cid-title">통화내역</h2>
		</div>

		<div class="cid-popup cid-call-popup-detail" v-if="state === 'open'">
			<div class="cid-title flex">
				<h2 v-on:click="state = 'close'">통화내역</h2>
			</div>
			<div class="call-list">
				<table>
					<colgroup>
						<col width="140px" />
						<col width="80px" />
						<col width="*" />
						<col width="60px" />
						<col width="100px" />
						<col width="80px" />
					</colgroup>
					<thead>
						<tr>
							<th>연락처</th>
							<th>환자명</th>
							<th>수신시간</th>
							<th>상태</th>
							<th>통화자</th>
							<th>동작</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="obj in storeRevptCid.list">
							<td class="center">{{ stringUtil.toPhone(obj.cid_call_no) }}</td>
							<td class="center">{{ obj.cid_name }}</td>
							<td class="center">{{ obj.cid_susin_date.substring(0, 19) }}</td>
							<td class="center">{{ stringUtil.toCidStatus(obj.cid_action) }}</td>
							<td class="center">{{ obj.cid_unm }}</td>
							<td class="center">
								{{ obj.cid_action }}
								<button v-if="obj.cid_action === ''" class="btn-action-counsel">상담시작</button>
								<!-- '1' -->
								<button v-if="obj.cid_action !== ''" class="btn-action-complete">완료</button>
								<!-- '9' -->
								<button v-if="obj.cid_action !== ''" class="btn-action-cancel">취소</button>
								<!-- '' -->
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	</div>
</template>

<style scoped>
.cid-call-info-wrap {
	position: absolute;
	left: 30px;
	bottom: 300px;
	width: 400px;

	color: #000;
	border: 2px solid #000;
	background: #ffffff;

	border-radius: 5px;

	z-index: 999999;

	.cid-section {
		border-bottom: 1px solid #efefc0;

		h3 {
			padding: 5px 10px;
			font-size: 20px;
			background-color: #feffc4;
		}

		table {
			width: 100%;
			thead {
				tr {
					th {
						text-align: center;
						padding: 5px 0;
						font-weight: 400;
					}
				}
			}

			tbody {
				tr {
					th {
						padding: 5px;
						text-align: right;
					}
					td {
						padding: 5px;
					}
				}	
			}

			tr {
				td {
					
				}
			}
		}
	}
}
.cid-call-wrap {
	position: absolute;
	left: 30px;
	bottom: 30px;

	color: #000;
	border: 2px solid #000;
	background: #34699a;

	border-radius: 5px;

	z-index: 999999;

	.flex {
		display: flex;

		.flex-block {
			flex: 1 1 0;
		}
	}

	.cid-popup {
		h2 {
			font-size: 28px;
			margin: 0;
		}
		.cid-title {
			cursor: pointer;
			margin: 0;
			padding: 5px 20px;
			color: #fff;
		}

		.comment {
			margin-top: -10px;
			margin-bottom: 10px;
			text-align: center;
			color: #fff;
		}
	}

	.cid-title {
		background: #34699a;
	}

	.cid-call-popup-detail {
		background-color: #fff;
		.call-list {
			height: 200px;
			overflow-y: scroll;
			margin: 5px;

			table {
				width: 700px;

				thead {
					tr {
						th {
							position: sticky;
							top: 0;
							background-color: #feffc4;
						}
					}
				}

				tbody {
					tr {
						td {
							button {
								margin: 2px;

								&.btn-action-counsel {
									background-color: #ff9b00;
								}

								&.btn-action-complete {
									background-color: #ffe100;
								}

								&.btn-action-cancel {
									background-color: #ebe389;
								}
							}
						}
					}
				}

				tr {
					th,
					td {
						height: 30px;
						border: 1px solid black;

						&.center {
							text-align: center;
						}
					}

					th {
						text-align: center;
					}
				}
			}
		}
	}
}
</style>
