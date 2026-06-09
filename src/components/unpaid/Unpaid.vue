<script setup>
import { ref, onMounted, inject, watch } from 'vue'
import { useRoute } from 'vue-router';
import { commonStore } from '@/stores/common'
import { treatementPaymentStore } from '@/stores/treatementPayment'
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';
import IconSearch from '@/components/icons/IconSearch.vue';
import IconRefresh from '@/components/icons/IconRefresh.vue';
import IconCopy from '@/components/icons/IconCopy.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeCommon = commonStore();
const storeTreatementPayment = treatementPaymentStore();

const arrListNum = [100, 50, 30, 20, 15, 10];
const listNum = ref(storeTreatementPayment.treatementPaymentUnpaidListCount);

const paging = ref('');
const page = ref(1);
const sort = ref('payment_idx');
const sortDirection = ref('DESC');
const num = ref(0);
const memo = ref('');

const totalRecord = ref(''); //총 수
const totalPage = ref('');

const loading = ref(false);
const alertMessage = ref('');

const search_type = ref('ptno');
const search_word = ref('');

const fnList = () => {
	loading.value = true;

	storeTreatementPayment
		.getTreatementPaymentUnpaidList(util.serialize(document.querySelector('#formSubmit')))
		.then(obj => {
			num.value = obj.num;
			paging.value = obj.paging;
			totalRecord.value = obj.totalRecord;
			totalPage.value = obj.totalPage;
		})
		.catch(function (error) {
			// 에러 처리
			alertMessage.value = '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.';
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
}

const fnRefresh = () => {
    search_type.value = 'ptno';
	search_word.value = '';
    fnSearch();
}

const fnListCount = () => {
	page.value = 1;
	storeTreatementPayment.setTreatementPaymentUnpaidListCount(listNum.value);

	setTimeout(() => {
		fnList();
	}, 1);
};

const fnCopyToClipboard = (val) => {
    if(!val) return;
    navigator.clipboard.writeText(val).then(() => {
        alert(`${val} 차트번호가 복사되었습니다.`);
    }).catch(err => {
        console.error('Copy failed', err);
    });
}

onMounted(() => {
	fnList();
})

window.goUnpaidPage = val => {
	page.value = val;

	setTimeout(() => {
		fnList();
	}, 1);
};

const emit = defineEmits(['alertMessage', 'confirmMessage'])
defineExpose({})
</script>

<template>
	<div class="unpaid-unpaid-page-wrap">
		<div>
			총 {{ totalRecord }}건 | 페이지번호 <strong>{{ page }}</strong
			>/{{ totalPage }}
		</div>
		<form id="formSubmit" v-on:submit.prevent="fnSearch">
			<input type="hidden" name="fnName" value="goUnpaidPage" />
			<input type="hidden" name="page" v-model="page" />
			<input type="hidden" name="search_type" v-model="search_type" />
			<input type="hidden" name="search_word" v-model="search_word" />
			<input type="hidden" name="sort" v-model="sort" />
			<input type="hidden" name="sortDirection" v-model="sortDirection" />
			<input type="hidden" name="del_yn" value="N" />
			<div class="searchCondition">
				<label for="search_type">
					<select name="search_type" id="search_type" v-model="search_type">
						<option value="ptno">차트번호</option>
						<option value="name">환자명</option>
					</select>
				</label>
				<label for="search_word"> <input type="text" id="search_word" name="search_word" v-model="search_word" autocomplete="off" /></label>
			
				<div class="btn-wrap">
					<button class="btn m-1" v-on:click="fnSearch"><IconSearch /> 검색</button>
					<button class="btn" onclick="fnRefresh()"><IconRefresh /> 초기화</button>
					<span>
						표시개수 :
						<select name="listNum" id="listNum" v-model="listNum" v-on:change="fnListCount">
							<option v-for="num in arrListNum" :value="num">{{ num }}</option>
						</select>
					</span>
				</div>
			</div>
		</form>
		<div class="list-wrap">
			<table class="table table-bordered">
				<colgroup>
					<col width="70px" />
					<col width="140px" />
					<col width="80px" />
					<col width="*" />
					<col width="100px" />
                    <col width="100px" />
                    <col width="100px" />
					<col width="100px" />
				</colgroup>
				<thead>
					<tr>
						<th>번호</th>
						<th>차트번호</th>
						<th>환자명</th>
						<th>연락처</th>
                        <th>순매출액</th>
                        <th>실제수납액</th>
						<th>미수금액</th>
						<th>수납일시</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="(obj, index) in storeTreatementPayment.treatementPaymentUnpaidList">
                        <td>{{ index + 1 }}</td>
						<td>
							<div style="display: flex; align-items: center; justify-content: center;">
								{{ obj.ptno }}
								<button type="button" @click="fnCopyToClipboard(obj.ptno)" style="border: none; background: transparent; cursor: pointer; margin-left: 5px; padding: 0; display: flex; align-items: center;" title="차트번호 복사">
									<IconCopy />
								</button>
							</div>
						</td>
                        <td>{{ obj.bpt_name }}</td>
                        <td>{{ obj.bpt_hpno }}</td>
                        <td>{{ stringUtil.comma(obj.sale_after_price) }}</td>
                        <td>{{ stringUtil.comma(obj.payment_price) }}</td>
                        <td>{{ stringUtil.comma(obj.unpaid_price) }}</td>
                        <td>{{ stringUtil.toDate(obj.payment_date) }}</td>
                    </tr>
					<tr v-if="!storeTreatementPayment.treatementPaymentUnpaidList || storeTreatementPayment.treatementPaymentUnpaidList.length == 0">
						<td colspan="8" class="no_data">검색된 정보가 없습니다.</td>
					</tr>
				</tbody>
			</table>

			<div v-if="storeTreatementPayment.treatementPaymentUnpaidList && storeTreatementPayment.treatementPaymentUnpaidList.length != 0" class="paging">
				<nav aria-label="Page navigation">
					<ul class="pagination" v-html="paging"></ul>
				</nav>
			</div>

			<Loading v-if="loading" />

			<ModalAlert v-if="alertMessage" dynamicId="modalAlert" :msg="alertMessage" @modalClose="alertMessage = ''" />
		</div>
	</div>
</template>

<style>
.unpaid-unpaid-page-wrap {
	max-width: 1200px;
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
			justify-content: right;
		}
		.btn-wrap {
			display: flex;
			flex: none;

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
					text-align: center;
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
