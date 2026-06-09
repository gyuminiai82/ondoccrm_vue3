<script setup>
import { ref, onMounted, inject } from 'vue';
import { commonStore } from '@/stores/common';
import { patientStore } from '@/stores/patient';
import IconClose from '../icons/IconClose.vue';
import IconSearch from '../icons/IconSearch.vue';
import IconSelect from '../icons/IconSelect.vue';
import Loading from '../common/Loading.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeCommon = commonStore();
const storePatient = patientStore();

const patientList = ref({});
const num = ref(0);
const paging = ref('');
const totalRecord = ref(''); //총 수
const totalPage = ref('');

const loading = ref(false);
const alertMessage = ref('');

const patientSearch = ref({
	searchType: 'name',
	searchWord: '',
	hpno: '',
	birthday: '',
	page: 1,
	listNum: 15,
	sort: 'bpt_enddt',
	sortDirection: 'DESC',
	fnName: 'goPatientSearch',
});

const init = obj => {
	patientSearch.value = { ...patientSearch.value, ...obj };

	fnListPatientSearch();
};

window.goPatientSearch = page => {
	patientSearch.value.page = page;
	fnListPatientSearch();
};

const fnListPatientSearch = () => {
	loading.value = true;

	storePatient
		.getPatientList(patientSearch.value)
		.then(obj => {
			patientList.value = obj.data;
			num.value = obj.num;
			paging.value = obj.paging;
			totalRecord.value = obj.totalRecord;
			totalPage.value = obj.totalPage;
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
			console.log(error);
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnPatientSelect = obj => {
	emit('patientSelect', obj);

	emit('modalClose', {});
};

const fnNewPatientInsert = () => {
	emit('newPatientInsert', patientSearch.value);

	emit('modalClose', {});
};

const emit = defineEmits(['modalClose', 'alertMessage', 'patientSelect', 'newPatientInsert']);
defineExpose({ init });
</script>

<template>
	<div class="modal-patient-search">
		<div class="popup-wrap">
			<div class="title-wrap">
				<h2>환자 리스트</h2>
				<div class="close">
					<IconClose v-on:click="emit('modalClose', {})" />
				</div>
			</div>
			<div class="search-wrap">
				<div class="search-form-wrap">
					<div class="search-form">
						<select v-model="patientSearch.searchType">
							<option value="name">성명</option>
							<option value="ptno">차트번호</option>
						</select>
						<input type="text" v-model="patientSearch.searchWord" autocomplete="off" @keyup.enter="fnListPatientSearch" />
						&nbsp; 휴대전화 :&nbsp;
						<input
							type="text"
							v-model="patientSearch.hpno"
							autocomplete="off"
							placeholder="숫자만입력"
							@keyup.enter="fnListPatientSearch"
						/>
						&nbsp; 생년월일 :&nbsp;
						<input
							type="text"
							v-model="patientSearch.birthday"
							autocomplete="off"
							placeholder="숫자만입력"
							@keyup.enter="fnListPatientSearch"
						/>
						&nbsp;&nbsp;&nbsp;&nbsp;
						<button v-on:click="fnListPatientSearch">&nbsp;&nbsp;<IconSearch />&nbsp;&nbsp;</button>
						&nbsp;
						<button class="btn-insert" v-on:click="fnNewPatientInsert">신규환자등록</button>
					</div>
					<div class="page-info">
						총 {{ totalRecord }}건 | 페이지번호 <strong>{{ patientSearch.page }}</strong
						>/{{ totalPage }}
					</div>
				</div>
			</div>
			<div class="patient-list">
				<table>
					<colgroup>
						<col width="50px" />
						<col width="40px" />
						<!-- <col width="40px" /> -->
						<col width="100px" />
						<col width="100px" />
						<col width="120px" />
						<col width="*" />
					</colgroup>
					<thead>
						<tr>
							<th>번호</th>
							<th>선택</th>
							<!-- <th>상세</th> -->
							<th>차트번호</th>
							<th>환자명</th>
							<th>생년월일</th>
							<th>휴대전화</th>
							<th>주소</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="(patient, index) in patientList" v-on:dblclick="fnPatientSelect(patient)">
							<td>{{ num - index }}</td>
							<td>
								<button v-on:click="fnPatientSelect(patient)">
									<IconSelect />
								</button>
							</td>
							<!-- <td>
                                <button v-on:click="fnPatientInfoDetail(patient)">
                                    <IconSearch />
                                </button>
                            </td> -->
							<td>{{ patient.bpt_ptno }}</td>
							<td>{{ patient.bpt_name }}</td>
							<td>{{ stringUtil.toDate(patient.bpt_birth) }}</td>
							<td>{{ patient.bpt_hpno }}</td>
							<td class="left">{{ patient.bpt_addr }}</td>
						</tr>
						<tr v-if="patientList.length == 0">
							<td colspan="7">검색된 환자가 없습니다.</td>
						</tr>
					</tbody>
				</table>
				<Loading v-if="loading" />
			</div>

			<div v-if="patientList && patientList.length != 0" class="paging">
				<nav>
					<ul class="pagination" v-html="paging"></ul>
				</nav>
			</div>
		</div>
	</div>
	<div class="modal-background"></div>
</template>

<style scoped>
.paging {
	padding: 10px 0;
	text-align: center;

	nav {
		display: inline-block;
	}

	ul {
		margin: 0;
		padding: 0;

		li {
			a {
			}
		}
	}
}

.modal-patient-search {
	z-index: 1000000;
	position: absolute;
	display: flex;

	width: 90vw;
	height: 90vh;

	align-items: center;
	justify-content: center;

	.popup-wrap {
		box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

		width: 900px;
		min-height: 550px;

		margin-left: -80px;
		margin-bottom: -80px;

		background-color: #fff;
		border: 3px solid #009fe3;
		border-radius: 5px;

		.title-wrap {
			display: flex;
			height: 30px;

			background-color: #009fe3;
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

		.search-wrap {
			padding: 5px;

			.search-form-wrap {
				display: flex;

				div {
					flex: 1 1 0;

					&.search-form {
						flex: 4 1 0;

						display: flex;

						align-items: center;

						input[type='text'],
						input[type='date'] {
							width: 85px;
						}

						.btn-wrap {
							margin-left: 30px;

							.btn-insert {
								display: flex;
								align-items: center;
							}
						}
					}
				}

				.page-info {
					display: flex;
					justify-content: end;
					align-items: center;
					margin-right: 15px;
				}
			}
		}

		.patient-list {
			position: relative;

			height: 410px;

			padding: 0 5px 5px 5px;
			overflow: auto;

			table {
				width: 100%;
				border-collapse: separate;
				border-spacing: 0;

				border-left: 1px solid #000;

				thead {
					position: sticky;
					background-color: #efefef;
					top: 0;

					tr {
						th {
							border-top: none !important;
							border-bottom: none !important;
							box-shadow: inset 0 1px 0 #000000, inset 0 -1px 0 #000000;
							padding: 1px 0;
						}
					}
				}

				tbody:nth-of-type(1) {
					tr:nth-of-type(1) {
						td {
							border-top: none !important;
						}
					}
				}

				tr {
					th,
					td {
						text-align: center;
						border-right: 1px solid #000;
						border-bottom: 1px solid #000;

						button {
							display: flex;
							align-items: center;
							justify-content: center;
							margin: 0 auto;
							padding: 0;
							width: 22px;
							height: 22px;

							cursor: pointer;
						}
					}

					td {
						height: 27px;

						&.left {
							padding: 0 5px;
							text-align: left;
						}
					}

					&:hover {
						background-color: #f7f7f7;
					}
				}
			}
		}
	}

	input {
		height: 26px;
	}

	input::placeholder {
		font-weight: bold;
		opacity: 0.5;
	}
	select {
		height: 26px;
	}

	button {
		display: flex;
		align-items: center;
		margin-left: 1px;

		height: 26px;

		border: 1px solid #000;
		background-color: #fff;

		cursor: pointer;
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
