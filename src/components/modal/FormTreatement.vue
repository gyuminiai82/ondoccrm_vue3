<script setup>
import { ref, onMounted, inject } from 'vue';
import IconClose from '../icons/IconClose.vue';
import IconSearch from '../icons/IconSearch.vue';
import TreatementCounsel from '../formTreatement/TreatementCounsel.vue';
import TreatementTreatement from '../formTreatement/TreatementTreatement.vue';
import TreatementPayment from '../formTreatement/TreatementPayment.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const nowPage = ref('counsel');

const formPatient = ref({
	ptno: '',
	name: '',
	birthday: '',
	gender: '',
	hpno: '',
	customer_memo: '',
	visit_path: '',
	event_sms: '',
});

const refTreatementCounsel = ref();
const refTreatementTreatement = ref();
const refTreatementPayment = ref();

let tempObj = {};

const init = obj => {
	tempObj = obj;
	nowPage.value = obj.menu;

	formPatient.value = { ...formPatient.value, ...obj };

	console.log(obj);

	setTimeout(() => {
		if (nowPage.value == 'counsel') {
			refTreatementCounsel.value.fnCheckId(obj);
		} else if (nowPage.value == 'treatement') {
			refTreatementTreatement.value.fnCheckId(obj);
		} else if (nowPage.value == 'payment') {
			refTreatementPayment.value.fnCheckId(obj);
		}
	}, 1);
};

const fnPageChange = val => {
	nowPage.value = val;

	setTimeout(() => {
		if (nowPage.value == 'counsel') {
			refTreatementCounsel.value.fnCheckId(tempObj);
		} else if (nowPage.value == 'treatement') {
			refTreatementTreatement.value.fnCheckId(tempObj);
		} else if (nowPage.value == 'payment') {
			refTreatementPayment.value.fnCheckId(tempObj);
		}
	}, 1);
};

const fnRefresh = obj => {
	emit('refresh', obj);
};

const fnAlertMessage = obj => {
	emit('alertMessage', obj);
};

const emit = defineEmits(['modalClose', 'alertMessage', 'refresh']);
defineExpose({ init });
</script>

<template>
	<div class="modal-form-treatement">
		<div class="popup-wrap">
			<div class="title-wrap">
				<h2>상담,진료,수납 입력/수정</h2>
				<div class="close">
					<IconClose v-on:click="emit('modalClose', {})" />
				</div>
			</div>
			<div class="content-wrap">
				<div class="btn-wrap">
					<div class="menu-wrap">
						<button v-on:click="fnPageChange('counsel')" v-bind:class="nowPage == 'counsel' ? 'active' : ''">상 담</button>
						<button v-on:click="fnPageChange('treatement')" v-bind:class="nowPage == 'treatement' ? 'active' : ''">
							진 료
						</button>
						<button v-on:click="fnPageChange('payment')" v-bind:class="nowPage == 'payment' ? 'active' : ''">수 납</button>
					</div>
					<div class="control-wrap">
						<button class="btn-modal-close" v-on:click="emit('modalClose', {})">닫 기</button>
					</div>
				</div>
				<div class="patient-wrap">
					<span class="patient-item">
						<label for="name">환자명</label>
						<input type="text" id="name" v-model="formPatient.name" autocomplete="off" disabled />
						<!-- <button>
                            <IconSearch />
                        </button> -->
					</span>
					<span class="patient-item">
						<label for="ptno">차트번호</label>
						<input type="text" id="ptno" v-model="formPatient.ptno" name="ptno" autocomplete="off" disabled />
					</span>
				</div>
				<div class="content-menu-wrap">
					<TreatementCounsel
						ref="refTreatementCounsel"
						v-if="nowPage == 'counsel'"
						:ptno="formPatient.ptno"
						:operation_schedule_idx="formPatient.operation_schedule_idx"
						@refresh="fnRefresh"
						@alertMessage="fnAlertMessage"
					/>
					<TreatementTreatement
						ref="refTreatementTreatement"
						v-if="nowPage == 'treatement'"
						:ptno="formPatient.ptno"
						:operation_schedule_idx="formPatient.operation_schedule_idx"
						@refresh="fnRefresh"
						@alertMessage="fnAlertMessage"
					/>
					<TreatementPayment
						ref="refTreatementPayment"
						v-if="nowPage == 'payment'"
						:ptno="formPatient.ptno"
						:operation_schedule_idx="formPatient.operation_schedule_idx"
						@refresh="fnRefresh"
						@alertMessage="fnAlertMessage"
					/>
				</div>
			</div>
		</div>
	</div>
	<div class="modal-background"></div>
</template>

<style scoped>
.modal-form-treatement {
	z-index: 1100000;
	position: absolute;
	display: flex;

	width: 90vw;
	height: 93vh;

	align-items: center;
	justify-content: center;

	.popup-wrap {
		box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

		width: 1008px;
		min-height: 730px;
		margin-left: 200px;
		margin-bottom: 124px;

		background-color: #fff;
		border: 3px solid #2c3ea5;
		border-radius: 5px;

		.title-wrap {
			display: flex;
			height: 30px;

			background-color: #7a8bf0;
			color: #fff;

			h2 {
				display: flex;
				flex: 1 1 0;
				margin: 0 0 3px 0;

				align-items: center;
				justify-content: center;

				font-size: 16px;
			}

			.close {
				display: flex;
				align-items: center;

				text-align: right;
				width: 20px;

				cursor: pointer;
			}
		}

		.content-wrap {
			padding: 5px;

			.btn-wrap {
				display: flex;
				margin: 5px 0;

				.menu-wrap {
					flex: 1 1 0;
				}

				.control-wrap {
					flex: 1 1 0;

					text-align: right;
				}

				height: 34px;

				button {
					margin-right: 10px;
					padding: 0 20px;
				}
			}

			.patient-wrap {
				display: flex;
				align-items: center;
				padding: 5px;
				margin: 0 0 5px 0;

				border: 1px solid #ccc;
				border-radius: 5px;

				span.patient-item {
					display: inline-block;
					width: 188px;

					label {
						width: 60px;
					}

					input[type='text'],
					input[type='date'] {
						width: 120px;
					}
					input[id='name'] {
						width: 90px;
					}

					button {
						vertical-align: top;
					}
				}
			}

			.content-menu-wrap {
			}
		}
	}

	input {
		height: 26px;
	}

	button {
		margin-left: 1px;

		height: 26px;

		border: 1px solid #000;
		background-color: #fff;
		border-radius: 3px;

		cursor: pointer;

		&.btn-modal-close {
			color: #fff;
			background-color: #5c5c5c;
		}
	}
}

.modal-background {
	z-index: 999999;
	position: fixed;

	width: 100vw;
	height: 100vh;

	background-color: #ccc;
	opacity: 0.5;
}
</style>
