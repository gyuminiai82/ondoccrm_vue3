<script setup>
import { ref, onMounted, inject } from 'vue';
import { useRoute } from 'vue-router';
import { commonStore } from '@/stores/common';
import { memoStore } from '@/stores/memo';
import { usrmngrStore } from '@/stores/usrmngr';
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';
import IconSearch from '@/components/icons/IconSearch.vue';
import IconRefresh from '@/components/icons/IconRefresh.vue';
import NoAuth from '@/components/common/NoAuth.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');
const route = useRoute();

const storeCommon = commonStore();
const storeMemo = memoStore();
const storeUsrmngr = usrmngrStore();

const arrListNum = [100, 50, 30, 20, 15, 10];
const listNum = ref(storeMemo.memoListCount);

const paging = ref('');
const page = ref(1);
const sort = ref('memo_idx');
const sortDirection = ref('DESC');
const num = ref(0);
const memo = ref('');

const totalRecord = ref(''); //총 수
const totalPage = ref('');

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
});

const checkAuth = () => {
	if (storeCommon.arrAuthMenu.filter(obj => obj.menu_code == storeCommon.path).length == 0) {
		authMenu.value = true;
	}
};

const fnList = () => {
	loading.value = true;

	storeMemo
		.getMemoList(util.serialize(document.querySelector('#formSubmit')))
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
	storeMemo.setMemoListCount(listNum.value);

	setTimeout(() => {
		fnList();
	}, 1);
};

window.goMemoPage = val => {
	page.value = val;

	setTimeout(() => {
		fnList();
	}, 1);
};
</script>

<template>
	<div class="memo-page-wrap">
		<div>
			총 {{ totalRecord }}건 | 페이지번호 <strong>{{ page }}</strong
			>/{{ totalPage }}
		</div>
		<form id="formSubmit" v-on:submit.prevent="fnSearch">
			<input type="hidden" name="fnName" value="goMemoPage" />
			<input type="hidden" name="page" v-model="page" />
			<input type="hidden" name="sort" v-model="sort" />
			<input type="hidden" name="sortDirection" v-model="sortDirection" />
			<div class="searchCondition">
				<label for="memo">메모내용 : <input type="text" id="memo" name="memo" v-model="memo" autocomplete="off" /></label>
				<label for="notice_yn"
					>공지여부 :
					<select name="notice_yn" id="notice_yn">
						<option value="">전체</option>
						<option value="Y">공지함</option>
						<option value="N">공지안함</option>
					</select>
				</label>
				<label for="del_yn"
					>삭제여부 :
					<select name="del_yn" id="del_yn">
						<option value="N">삭제안함</option>
						<option value="Y">삭제함</option>
						<option value="">전체</option>
					</select>
				</label>
			</div>
			<div class="btn-wrap">
				<button class="btn m-1" v-on:click="fnSearch"><IconSearch /> 검색</button>
				<button class="btn" onclick="window.location.reload()"><IconRefresh /> 초기화</button>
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
					<col width="140px" />
					<col width="80px" />
					<col width="*" />
					<col width="120px" />
					<col width="100px" />
					<col width="140px" />
				</colgroup>
				<thead>
					<tr>
						<th>번호</th>
						<th>메모작성일</th>
						<th>공지여부</th>
						<th>메모내용</th>
						<th>작성자</th>
						<th>삭제여부</th>
						<th>삭제일시</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="(memoData, index) in storeMemo.memoList">
						<td class="center">
							<span v-if="num - index > 0">
								{{ num - index }}
							</span>
						</td>
						<td class="center">
							{{ stringUtil.toDate(memoData.write_date) }}
							{{ stringUtil.toMemoTime(memoData.write_date) }}
						</td>
						<td class="center">
							{{ memoData.notice_yn }}
						</td>
						<td><span v-html="util.setSearchWord(memo, memoData.memo)"></span></td>
						<td class="center">{{ memoData.write_id }}({{ memoData.write_name }})</td>
						<td class="center">
							{{ memoData.del_yn }}
						</td>
						<td class="center">
							{{ memoData.del_date && stringUtil.toDate(memoData.del_date) }}
							{{ memoData.del_date && stringUtil.toTime(memoData.del_date) }}
						</td>
					</tr>
					<tr>
						<td v-if="storeMemo.memoList && storeMemo.memoList.length == 0" class="no_data" colspan="11">
							검색된 정보가 없습니다.
						</td>
					</tr>
				</tbody>
			</table>

			<div v-if="storeMemo.memoList && storeMemo.memoList.length != 0" class="paging">
				<nav aria-label="Page navigation">
					<ul class="pagination" v-html="paging"></ul>
				</nav>
			</div>

			<Loading v-if="loading" />

			<ModalAlert v-if="alertMessage" dynamicId="modalAlert" :msg="alertMessage" @modalClose="alertMessage = ''" />
		</div>

		<NoAuth v-if="authMenu" />
	</div>
</template>

<style>
.memo-page-wrap {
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
