<script setup>
import { ref, onMounted, inject } from 'vue';
import { onlineReserveStore } from '@/stores/onlineReserve';

const storeOnlineReserve = onlineReserveStore();

const util = inject('util');
const stringUtil = inject('stringUtil');

const state = ref('close');

const fnOnlineReserve = obj => {
	//온라인 예약하기 버튼 클릭시 rev_confirm 상태 T로변경
	//todo 하단 주석 제거
	storeOnlineReserve.putOnlineReserveIng({ rev_confirm: 'T', rev_cell: '', rev_bookingkey: obj.rev_bookingkey }).then(data => {
		storeOnlineReserve.getOnlineReserve();
	});
	emit('onlineReserve', obj);
};

const fnOnlineReserveCancel = obj => {
	//온라인 취소하기 버튼 클릭시 rev_confirm 상태 T로변경
	storeOnlineReserve.putOnlineReserveIng({ rev_confirm: 'T', rev_cell: '', rev_bookingkey: obj.rev_bookingkey }).then(data => {
		storeOnlineReserve.getOnlineReserve();
	});

	// let tempArr = obj.rev_datetime.replaceAll('-', '').replaceAll(':', '').split(' ');

	// obj.rev_date = tempArr[0];
	// obj.rev_time = tempArr[1].substring(0, 4);

	emit('onlineReserveCancel', obj);
};

const emit = defineEmits(['onlineReserve', 'onlineReserveCancel']);
</script>

<template>
	<div class="online-reserve-wrap">
		<div class="online-popup online-reserve-popup" v-if="state === 'close'" v-on:click="state = 'open'">
			<h2>온라인예약</h2>
			<div class="comment">(네이버/카카오/당근)</div>
		</div>

		<div class="online-popup online-reserve-popup-detail" v-if="state === 'open'">
			<h2 v-on:click="state = 'close'">온라인예약</h2>
			<div class="reserve-list">
				<table>
					<colgroup>
						<col width="50px" />
						<col width="100px" />
						<col width="80px" />
						<col width="60px" />
						<col width="60px" />
						<col width="110px" />
						<col width="*" />
						<col width="80px" />
					</colgroup>
					<thead>
						<tr>
							<th>플랫폼</th>
							<th>예약명</th>
							<th>예약요청일</th>
							<th>요청시간</th>
							<th>고객명</th>
							<th>연락처</th>
							<th>요청사항</th>
							<th>관리</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="reserve in storeOnlineReserve.onlineReserveData">
							<td class="center">{{ reserve.rev_platformtype }}</td>
							<td class="center">{{ reserve.rev_reservationname }}</td>
							<td class="center">{{ stringUtil.toDate(reserve.rev_date) }}</td>
							<td class="center">{{ stringUtil.toTime(reserve.rev_time) }}</td>
							<td class="center">{{ reserve.rev_visitorname ? reserve.rev_visitorname : reserve.rev_name }}</td>
							<td class="center">
								{{ stringUtil.toPhone(reserve.rev_visitorphone ? reserve.rev_visitorphone : reserve.rev_phone) }}
							</td>
							<td class="center">{{ reserve.rev_userrequest }}</td>
							<td class="center">
								<button
									v-if="reserve.rev_confirm == 'N' && reserve.rev_state != 'BS_CANCELLED'"
									class="active"
									v-on:click="fnOnlineReserve(reserve)"
								>
									예약하기
								</button>
								<button
									v-if="reserve.rev_confirm == 'N' && reserve.rev_state == 'BS_CANCELLED'"
									class="active"
									v-on:click="fnOnlineReserveCancel(reserve)"
								>
									취소하기
								</button>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	</div>
</template>

<style scoped>
.online-reserve-wrap {
	position: absolute;
	left: 30px;
	bottom: 90px;

	color: #000;
	border: 2px solid #000;
	background: #1ec800;

	border-radius: 5px;

	z-index: 999999;

	.online-popup {
		h2 {
			font-size: 22px;
			margin: 0;
			padding: 10px 20px;
			cursor: pointer;

			color: #fff;
		}

		.comment {
			margin-top: -10px;
			margin-bottom: 10px;
			text-align: center;
			color: #fff;
		}
	}

	h2 {
		background: #1ec800;
	}

	.online-reserve-popup-detail {
		.reserve-list {
			background-color: #fff;
			padding: 5px;

			table {
				width: 700px;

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
