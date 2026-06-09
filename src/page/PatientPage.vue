<script setup>
import { ref, onMounted, inject } from 'vue';
import { useRoute } from 'vue-router';
import { commonStore } from '@/stores/common';
import { patientStore } from '@/stores/patient';
import { patientJonginfoStore } from '@/stores/patientJonginfo';
import { usrmngrStore } from '@/stores/usrmngr';
import { settingStore } from '@/stores/setting';
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';
import IconSearch from '@/components/icons/IconSearch.vue';
import IconRefresh from '@/components/icons/IconRefresh.vue';
import NoAuth from '@/components/common/NoAuth.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');
const route = useRoute();

const storeCommon = commonStore();
const storePatient = patientStore();
const patientJonginfo = patientJonginfoStore();
const storeUsrmngr = usrmngrStore();
const storeSetting = settingStore();

const arrListNum = [100, 50, 30, 20, 15, 10];
const listNum = ref(storePatient.patientListCount);

//뭐지??
// let objPaging = {}
// objPaging.listNum = listNum.value

const paging = ref('');
const page = ref(1);
const sort = ref('bpt_enddt');
const sortDirection = ref('DESC');
const num = ref(0);
const ptno = ref('');
const name = ref('');
const hpno = ref('');
const resno = ref('');
const jubsumemo = ref('');
const totalRecord = ref(''); //총 수
const totalPage = ref('');

const selectedPatient = ref(null);

const loading = ref(false);
const alertMessage = ref('');

const authMenu = ref(false);

onMounted(() => {
	storeCommon.setPath(route.path.split('/')[1]);

	if (storeCommon.arrAuthMenu.length == 0) {
		storeUsrmngr.getAuthMenuList(storeCommon.memberId).then(data => {
			checkAuth();
		});
	} else {
		checkAuth();
	}

	fnList();
	//새로고침시 종구분값 없으면 다시 로딩
	if (!patientJonginfo.patientJonginfoData) patientJonginfo.getPatientJonginfo();
});
const checkAuth = () => {
	if (storeCommon.arrAuthMenu.filter(obj => obj.menu_code == storeCommon.path).length == 0) {
		authMenu.value = true;
	}
};

const fnList = () => {
	loading.value = true;

	storePatient
		.getPatientList(util.serialize(document.querySelector('#formSubmit')))
		.then(obj => {
			num.value = obj.num;
			paging.value = obj.paging;
			totalRecord.value = obj.totalRecord;
			totalPage.value = obj.totalPage;
		})
		.catch(function (error) {
			// 에러 처리
			alertMessage.value = '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.';
			console.log(error);
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnSearch = () => {
	page.value = 1;

	setTimeout(() => {
		fnList();
	}, 1);
};

const fnSort = (val, val2) => {
	page.value = 1;
	sort.value = val;
	sortDirection.value = val2;

	setTimeout(() => {
		fnList();
	}, 1);
};

const fnListCount = () => {
	page.value = 1;
	storePatient.setPatientListCount(listNum.value);

	setTimeout(() => {
		fnList();
	}, 1);
};

const fnSelectPatient = ptno => {
	selectedPatient.value = ptno;
};

window.goPage = val => {
	page.value = val;

	setTimeout(() => {
		fnList();
	}, 1);
};
</script>

<template>
	<div class="patient-page-wrap">
		<div>
			총 {{ totalRecord }}건 | 페이지번호 <strong>{{ page }}</strong>/{{ totalPage }}
		</div>
		<form id="formSubmit" v-on:submit.prevent="fnSearch">
			<input type="hidden" name="fnName" value="goPage" />
			<input type="hidden" name="page" v-model="page" />
			<input type="hidden" name="sort" v-model="sort" />
			<input type="hidden" name="sortDirection" v-model="sortDirection" />
			<div class="searchCondition">
				<label for="ptno">차트번호 : <input type="text" id="ptno" name="ptno" v-model="ptno"
						autocomplete="off" /></label>
				<label for="name">환자명 : <input type="text" id="name" name="name" v-model="name"
						autocomplete="off" /></label>
				<label for="resno">주민번호 : <input type="text" id="resno" name="resno" v-model="resno"
						autocomplete="off" /></label>
				<label for="hpno">이동전화 : <input type="text" id="hpno" name="hpno" v-model="hpno"
						autocomplete="off" /></label>
				<label for="jubsumemo">고객메모 : <input type="text" id="jubsumemo" name="jubsumemo" v-model="jubsumemo"
						autocomplete="off" /></label>
				<!-- <label for="jogubun">종별구분 : 
                <select name="jogubun" id="jogubun">
                    <option value="">전체</option>
                    <option v-for="jongInfo in patientJonginfo.patientJonginfoData" :value="jongInfo.bji_code">{{ jongInfo.bji_name }}</option>
                </select>
            </label> -->
			</div>
			<div class="btn-wrap">
				<button class="btn m-1" v-on:click="fnSearch">
					<IconSearch /> 검색
				</button>
				<button class="btn" onclick="window.location.reload()">
					<IconRefresh /> 초기화
				</button>
				<span>
					표시개수 :
					<select name="listNum" id="listNum" v-model="listNum" v-on:change="fnListCount">
						<option v-for="num in arrListNum" :value="num">{{ num }}</option>
					</select>
				</span>
			</div>
		</form>
		<div class="list-wrap">
			<table class="table table-bordered">
				<colgroup>
					<col width="70px" />
					<col width="100px" />
					<col width="80px" />
					<col width="120px" />
					<col width="80px" />
					<col width="100px" />
					<col width="140px" />
					<col width="260px" />
					<col width="100px" />
					<col width="*" />
				</colgroup>
				<thead>
					<tr>
						<th>번호</th>
						<th v-bind:class="sort == 'bpt_ptno' ? 'under' : ''">
							차트번호
							<div class="sort-wrap">
								<div v-on:click="fnSort('bpt_ptno', 'ASC')">
									<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
										class="bi bi-caret-up-fill"
										v-bind:class="sort == 'bpt_ptno' && sortDirection == 'ASC' ? 'active' : ''"
										viewBox="0 0 16 16">
										<path
											d="m7.247 4.86-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
									</svg>
								</div>
								<div v-on:click="fnSort('bpt_ptno', 'DESC')">
									<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
										class="bi bi-caret-down-fill"
										v-bind:class="sort == 'bpt_ptno' && sortDirection == 'DESC' ? 'active' : ''"
										viewBox="0 0 16 16">
										<path
											d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
									</svg>
								</div>
							</div>
						</th>
						<th v-bind:class="sort == 'bpt_name' ? 'under' : ''">
							환자명
							<div class="sort-wrap">
								<div v-on:click="fnSort('bpt_name', 'ASC')">
									<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
										class="bi bi-caret-up-fill"
										v-bind:class="sort == 'bpt_name' && sortDirection == 'ASC' ? 'active' : ''"
										viewBox="0 0 16 16">
										<path
											d="m7.247 4.86-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
									</svg>
								</div>
								<div v-on:click="fnSort('bpt_name', 'DESC')">
									<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
										class="bi bi-caret-down-fill"
										v-bind:class="sort == 'bpt_name' && sortDirection == 'DESC' ? 'active' : ''"
										viewBox="0 0 16 16">
										<path
											d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
									</svg>
								</div>
							</div>
						</th>
						<th v-bind:class="sort == 'bpt_resno' ? 'under' : ''">
							주민번호
							<div class="sort-wrap">
								<div v-on:click="fnSort('bpt_resno', 'ASC')">
									<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
										class="bi bi-caret-up-fill"
										v-bind:class="sort == 'bpt_resno' && sortDirection == 'ASC' ? 'active' : ''"
										viewBox="0 0 16 16">
										<path
											d="m7.247 4.86-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
									</svg>
								</div>
								<div v-on:click="fnSort('bpt_resno', 'DESC')">
									<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
										class="bi bi-caret-down-fill"
										v-bind:class="sort == 'bpt_resno' && sortDirection == 'DESC' ? 'active' : ''"
										viewBox="0 0 16 16">
										<path
											d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
									</svg>
								</div>
							</div>
						</th>
						<th>종별구분</th>
						<th>최초내원일</th>
						<!-- <th v-bind:class="sort == 'bpt_enddt' ? 'under' : ''">
							최종내원일
							<div class="sort-wrap">
								<div v-on:click="fnSort('bpt_enddt', 'ASC')">
									<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
										class="bi bi-caret-up-fill"
										v-bind:class="sort == 'bpt_enddt' && sortDirection == 'ASC' ? 'active' : ''"
										viewBox="0 0 16 16">
										<path
											d="m7.247 4.86-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
									</svg>
								</div>
								<div v-on:click="fnSort('bpt_enddt', 'DESC')">
									<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
										class="bi bi-caret-down-fill"
										v-bind:class="sort == 'bpt_enddt' && sortDirection == 'DESC' ? 'active' : ''"
										viewBox="0 0 16 16">
										<path
											d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
									</svg>
								</div>
							</div>
						</th> -->
						<!-- <th>전화번호</th> -->
						<th>이동전화</th>
						<th>주소</th>
						<th>내원경로</th>
						<th>고객메모</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="(patientData, index) in storePatient.patientList">
						<td class="center">
							<span v-if="num - index > 0">
								{{ num - index }}
							</span>
						</td>
						<td class="center">
							<!-- <button v-on:click="fnSelectPatient(patientData.bpt_ptno)">
								<IconSearch />
							</button> -->

							<span v-html="util.setSearchWord(ptno, patientData.bpt_ptno)"></span>
						</td>
						<td class="center"><span v-html="util.setSearchWord(name, patientData.bpt_name)"></span></td>
						<td class="center"><span v-html="util.setSearchWord(resno, stringUtil.toJumin(patientData.bpt_resno))"></span>
						</td>
						<td class="center">{{ util.toJongInfo(patientJonginfo.patientJonginfoData, patientData.bpt_jogubun) }}</td>
						<td class="center">{{ stringUtil.toDate(patientData.bpt_initdt) }}</td>
						<!-- <td>{{ stringUtil.toDate(patientData.bpt_enddt) }}</td> -->
						<!-- <td>{{ patientData.bpt_telno }}</td> -->
						<td class="center"><span v-html="util.setSearchWord(hpno, patientData.bpt_hpno)"></span></td>
						<td>{{ patientData.bpt_addr }} {{ patientData.bpt_addr2 }}</td>
						<td class="center">{{ stringUtil.toPath(storeSetting.visitPath, patientData.bpt_channel) }}</td>
						<td><span v-html="util.setSearchWord(jubsumemo, patientData.bpt_jubsumemo)"></span></td>
					</tr>
					<tr>
						<td v-if="storePatient.patientList && storePatient.patientList.length == 0" class="no_data"
							colspan="11">
							검색된 정보가 없습니다.
						</td>
					</tr>
				</tbody>
			</table>

			<div v-if="storePatient.patientList && storePatient.patientList.length != 0" class="paging">
				<nav aria-label="Page navigation">
					<ul class="pagination" v-html="paging"></ul>
				</nav>
			</div>

			<Loading v-if="loading" />

			<ModalAlert v-if="alertMessage" dynamicId="modalAlert" :msg="alertMessage"
				@modalClose="alertMessage = ''" />
		</div>

		<NoAuth v-if="authMenu" />
	</div>
</template>

<style>
.patient-page-wrap {
	position: relative;
	padding: 10px 10px;

	width: 100%;

	form {
		display: flex;
		padding: 10px 0;

		.searchCondition {
			display: flex;
			flex: 1 1 0;

			align-items: center;
		}

		.btn-wrap {
			display: flex;
			flex: none;

			width: 350px;

			text-align: right;

			align-items: center;

			span {
				margin-left: 40px;
			}

			button {
				display: flex;
				align-items: center;
				height: 30px;
				border: 1px solid #000;
			}
		}

		label {
			margin-right: 10px;
		}

		#ptno {
			width: 70px;
		}

		#name {
			width: 80px;
		}

		#hpno {
			width: 80px;
		}

		#resno {
			width: 80px;
		}

		#jubsumemo {
			width: 150px;
		}

		select {
			height: 30px;
			border: 1px solid #495057;
			border-radius: 2px;
		}
	}

	table {
		thead {
			tr {
				th {
					text-align: center;
					vertical-align: middle;
					background-color: #efefef;

					&.under {
						text-decoration: underline;
					}

					.sort-wrap {
						vertical-align: text-top;
						display: inline-block;

						div {
							line-height: 0;

							.active {
								color: #009fe3;
							}
						}
					}
				}
			}
		}

		tbody {
			tr {
				td {
					&.no_data {
						padding: 200px;
						text-align: center;
					}

					&.center {
						text-align: center;
					}

					span {
						.word {
							font-weight: bold;
							color: #0d7bcb;
						}
					}

					button {
						background-color: #fff;
						border: 1px solid #000;
						border-radius: 5px;
						margin-right: 3px;
					}
				}
			}
		}
	}

	.paging {
		display: flex;
		justify-content: center;

		margin: 0 0 50px 0;
	}
}
</style>
