<script setup>
import { ref, onMounted, onUnmounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import { treatementItemStore } from '@/stores/treatementItem';
import { treatementItemDetailStore } from '@/stores/treatementItemDetail';
import SettingTreatementItemForm from './SettingTreatementItemForm.vue';
import SettingTreatementItemDetailForm from './SettingTreatementItemDetailForm.vue';
import Loading from '../common/Loading.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeSetting = settingStore();
const storeTreatementItem = treatementItemStore();
const storeTreatementItemDetail = treatementItemDetailStore();

const refSettingTreatementItemForm = ref();
const refSettingTreatementItemDetailForm = ref();

const flagSettingTreatementItemForm = ref(false);
const flagSettingTreatementItemDetailForm = ref(false);

const loadingTreatementItem = ref(false);
const loadingTreatementItemDetail = ref(false);

const listTreatementItem = ref([]);
const listTreatementItemDetail = ref([]);

const confirmMessageTreatementItem = ref('');
const confirmMessageTreatementItemDetail = ref('');

const selectedItem = ref(null);
const execChange = ref(false);

onMounted(() => {
	fnListTreatementItem();
});

onUnmounted(() => {
	if(execChange.value) {
		storeTreatementItem
		.getTreatementItemListSearch()
		.then(obj => {
			storeSetting.treatementItem = ref(obj);
		})
		.catch(error => {
			//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
			storeSetting.treatementItem = ref([]);
		})
		.finally(() => { });
	}
})

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

//항목(대)
const fnListTreatementItem = () => {
	loadingTreatementItem.value = true;
	storeTreatementItem
		.getTreatementItemList()
		.then(data => {
			listTreatementItem.value = data;
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loadingTreatementItem.value = false;
		});
};

const fnInsertTreatementItemComplete = () => {
	flagSettingTreatementItemForm.value = false;

	fnListTreatementItem();

	//진료항목 메뉴 벗어나면 refresh
	execChange.value = true;
};

const fnUpdateTreatementItem = val => {
	flagSettingTreatementItemForm.value = true;

	setTimeout(() => {
		refSettingTreatementItemForm.value.init(JSON.parse(val));
	}, 1);
};

let tempObjDeleteTreatementItem = null;
const fnDeleteTreatementItem = obj => {
	if (obj.sub_cnt > 0) {
		emit('alertMessage', '하위 항목이 있으면 삭제하실 수 없습니다. <br>하위 항목 삭제 후 시도하세요.');
		return;
	}

	tempObjDeleteTreatementItem = obj;

	confirmMessageTreatementItem.value = '정말로 삭제하시겠습니까?';
};

const fnDeleteTreatementItemComplete = () => {
	loadingTreatementItem.value = true;
	storeTreatementItem
		.deleteTreatementItem(tempObjDeleteTreatementItem)
		.then(data => {
			if (data.status == '200') {
				fnInsertTreatementItemComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingTreatementItem.value = false;
		});

	confirmMessageTreatementItem.value = '';

	//진료항목 메뉴 벗어나면 refresh
	execChange.value = true;
};

const fnTreatementItemSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = listTreatementItem.value[idx - 1];
	} else if (direction == 'down') {
		tempObj = listTreatementItem.value[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ treatement_item_idx: obj.treatement_item_idx, sort: tempObj.sort });
	arrTemp.push({ treatement_item_idx: tempObj.treatement_item_idx, sort: obj.sort });

	loadingTreatementItem.value = true;
	storeTreatementItem
		.updateTreatementItemSort({ arrValue: JSON.stringify(arrTemp) })
		.then(data => {
			if (data.status == '200') {
				fnInsertTreatementItemComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingTreatementItem.value = false;
		});

	//진료항목 메뉴 벗어나면 refresh
	execChange.value = true;
};

const fnClickTreatementItem = obj => {
	selectedItem.value = obj;

	fnListTreatementItemDetail({ treatement_item_idx: obj.treatement_item_idx });
};

//항목(소)
const fnTreatementDetailForm = () => {
	if (selectedItem.value == null) {
		emit('alertMessage', '항목(대)를 선택하셔야 항목을 추가할 수 있습니다.');

		return;
	}

	flagSettingTreatementItemDetailForm.value = true;

	setTimeout(() => {
		refSettingTreatementItemDetailForm.value.init('insert', { treatement_item_idx: selectedItem.value.treatement_item_idx });
	}, 1);
};

const fnListTreatementItemDetail = obj => {
	if (obj == undefined) {
		obj = { treatement_item_idx: document.querySelector('.treatement-item-big tr.active td input[name=idx]').value };
	}

	loadingTreatementItemDetail.value = true;
	storeTreatementItemDetail
		.getTreatementItemDetailList(obj)
		.then(data => {
			listTreatementItemDetail.value = data;
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loadingTreatementItemDetail.value = false;
		});
};

const fnInsertTreatementItemDetailComplete = () => {
	flagSettingTreatementItemDetailForm.value = false;

	fnListTreatementItemDetail();

	fnListTreatementItem();

	//진료항목 메뉴 벗어나면 refresh
	execChange.value = true;
};

const fnUpdateTreatementItemDetail = val => {
	flagSettingTreatementItemDetailForm.value = true;

	setTimeout(() => {
		refSettingTreatementItemDetailForm.value.init('update', JSON.parse(val));
	}, 1);
};

let tempObjDeleteTreatementItemDetail = null;
const fnDeleteTreatementItemDetail = obj => {
	tempObjDeleteTreatementItemDetail = obj;

	confirmMessageTreatementItemDetail.value = '정말로 삭제하시겠습니까?';
};

const fnDeleteTreatementItemDetailComplete = () => {
	loadingTreatementItemDetail.value = true;
	storeTreatementItemDetail
		.deleteTreatementItemDetail(tempObjDeleteTreatementItemDetail)
		.then(data => {
			if (data.status == '200') {
				fnInsertTreatementItemDetailComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingTreatementItemDetail.value = false;
		});

	confirmMessageTreatementItemDetail.value = '';

	//진료항목 메뉴 벗어나면 refresh
	execChange.value = true;
};

const fnTreatementItemDetailSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = listTreatementItemDetail.value[idx - 1];
	} else if (direction == 'down') {
		tempObj = listTreatementItemDetail.value[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ treatement_item_detail_idx: obj.treatement_item_detail_idx, sort: tempObj.sort });
	arrTemp.push({ treatement_item_detail_idx: tempObj.treatement_item_detail_idx, sort: obj.sort });

	loadingTreatementItemDetail.value = true;
	storeTreatementItemDetail
		.updateTreatementItemDetailSort({ arrValue: JSON.stringify(arrTemp) })
		.then(data => {
			if (data.status == '200') {
				fnInsertTreatementItemDetailComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingTreatementItemDetail.value = false;
		});

	//진료항목 메뉴 벗어나면 refresh
	execChange.value = true;
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="treatement-item-wrap">
		<section>
			<h2>진료항목 관리</h2>
			<div class="wrap">
				<div class="section-column treatement-item-big">
					<div class="btn-wrap">
						<button v-on:click="flagSettingTreatementItemForm = true">
							<IconPlus /> 항목 추가
						</button>

						<SettingTreatementItemForm ref="refSettingTreatementItemForm"
							v-if="flagSettingTreatementItemForm"
							@insertTreatementItemComplete="fnInsertTreatementItemComplete"
							@modalClose="flagSettingTreatementItemForm = false" @alertMessage="fnAlertMessage" />
					</div>

					<div class="treatement-item">
						<h3>항목(대)</h3>

						<div class="scroll-wrap">
							<table>
								<colgroup>
									<col width="*" />
									<col width="60px" />
									<col width="65px" />
									<col width="65px" />
								</colgroup>
								<thead>
									<tr>
										<th>항목(대)</th>
										<th>사용여부</th>
										<th>정렬</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="(item, index) in listTreatementItem" v-bind:class="selectedItem && selectedItem.treatement_item_idx == item.treatement_item_idx ? 'active' : ''
										">
										<td v-on:click="fnClickTreatementItem(item)">
											{{ item.name }}
											<input type="hidden" name="idx" v-bind:value="item.treatement_item_idx" />
										</td>
										<td v-on:click="fnClickTreatementItem(item)">{{ item.use_yn }}</td>
										<td>
											<button v-if="index != 0"
												v-bind:class="index != listTreatementItem.length - 1 ? 'mr-5' : ''"
												v-on:click="fnTreatementItemSort('up', item, index)">
												<IconArrowUp />
											</button>
											<button v-if="index != listTreatementItem.length - 1"
												v-on:click="fnTreatementItemSort('down', item, index)">
												<IconArrowDown />
											</button>
										</td>
										<td>
											<button class="mr-5"
												v-on:click="fnUpdateTreatementItem(JSON.stringify(item))">
												<IconModify />
											</button>
											<button v-on:click="fnDeleteTreatementItem(item)">
												<IconTrash />
											</button>
										</td>
									</tr>
									<tr v-if="listTreatementItem.length == 0">
										<td colspan="4">등록된 데이터가 없습니다.</td>
									</tr>
								</tbody>
							</table>
						</div>

						<Loading v-if="loadingTreatementItem" />
						<ModalConfirm v-if="confirmMessageTreatementItem" dynamicId="modalConfirmTreatementItem"
							:msg="confirmMessageTreatementItem" @modalClose="confirmMessageTreatementItem = ''"
							@exYes="fnDeleteTreatementItemComplete" />
					</div>
				</div>

				<div class="section-column">
					<div class="btn-wrap">
						<button v-on:click="fnTreatementDetailForm">
							<IconPlus /> 항목 추가
						</button>

						<SettingTreatementItemDetailForm ref="refSettingTreatementItemDetailForm"
							v-if="flagSettingTreatementItemDetailForm"
							@insertTreatementItemDetailComplete="fnInsertTreatementItemDetailComplete"
							@modalClose="flagSettingTreatementItemDetailForm = false" @alertMessage="fnAlertMessage" />
					</div>

					<div class="treatement-item">
						<h3>항목(소)</h3>

						<div class="scroll-wrap">
							<table>
								<colgroup>
									<col width="*" />
									<col width="90px" />
									<col width="60px" />
									<col width="60px" />
									<col width="60px" />
									<col width="65px" />
									<col width="65px" />
								</colgroup>
								<thead>
									<tr>
										<th>항목(소)</th>
										<th>총진료비</th>
										<th>할인액</th>
										<th>진료횟수</th>
										<th>사용여부</th>
										<th>정렬</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="(itemDetail, index) in listTreatementItemDetail">
										<td>
											{{ itemDetail.name }}
											<input type="hidden" name="idx"
												v-bind:value="itemDetail.treatement_item_detail_idx" />
										</td>
										<td>{{ stringUtil.comma(itemDetail.price) }}원</td>
										<td>{{ stringUtil.comma(itemDetail.sale_price) }}원</td>
										<td>{{ stringUtil.comma(itemDetail.item_count) }}회</td>
										<td>{{ itemDetail.use_yn }}</td>
										<td>
											<button v-if="index != 0"
												v-bind:class="index != listTreatementItemDetail.length - 1 ? 'mr-5' : ''"
												v-on:click="fnTreatementItemDetailSort('up', itemDetail, index)">
												<IconArrowUp />
											</button>
											<button v-if="index != listTreatementItemDetail.length - 1"
												v-on:click="fnTreatementItemDetailSort('down', itemDetail, index)">
												<IconArrowDown />
											</button>
										</td>
										<td>
											<button class="mr-5"
												v-on:click="fnUpdateTreatementItemDetail(JSON.stringify(itemDetail))">
												<IconModify />
											</button>
											<button v-on:click="fnDeleteTreatementItemDetail(itemDetail)">
												<IconTrash />
											</button>
										</td>
									</tr>
									<tr v-if="selectedItem && listTreatementItemDetail.length == 0">
										<td colspan="7">등록된 데이터가 없습니다.</td>
									</tr>
									<tr v-if="!selectedItem">
										<td colspan="7">항목(대)를 선택하세요.</td>
									</tr>
								</tbody>
							</table>
						</div>

						<Loading v-if="loadingTreatementItemDetail" />
						<ModalConfirm v-if="confirmMessageTreatementItemDetail"
							dynamicId="modalConfirmTreatementItemDetail" :msg="confirmMessageTreatementItemDetail"
							@modalClose="confirmMessageTreatementItemDetail = ''"
							@exYes="fnDeleteTreatementItemDetailComplete" />
					</div>
				</div>
			</div>
		</section>
	</div>
</template>

<style scoped>
.treatement-item-wrap {
	section {
		box-shadow: 5px 5px 5px 5px #efefef;

		width: 1000px;
		margin-top: 30px;
		position: relative;
		padding: 10px;

		border: 1px solid #ccc;
		border-radius: 5px;

		h2 {
			position: absolute;
			top: -10px;

			padding: 0 5px;

			font-size: 14px;
			font-weight: bold;
			color: #999;

			background-color: #fff;
		}

		.wrap {
			display: flex;

			.section-column:nth-child(1) {
				border-right: 1px solid #ccc;
			}

			.section-column {
				flex: 1 1 0;

				&.treatement-item-big {
					flex: none;
					width: 350px;
				}

				padding: 10px;

				.section-row {
					padding: 10px 0;

					span.label {
						display: inline-block;
						width: 70px;
					}

					span {
						label {
							input {
								vertical-align: middle;
							}

							margin-left: 5px;
						}
					}
				}

				.treatement-item {
					position: relative;

					margin: 10px 0 0 0;
					padding: 10px;
					min-height: 600px;
					height: 600px;

					border: 1px solid #ccc;
					border-radius: 5px;

					h3 {
						font-size: 16px;
					}

					.scroll-wrap {
						height: 500px;
						overflow-y: auto;
					}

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
							&.active {
								background-color: #ccc;
							}

							th,
							td {
								padding: 5px 0;
								text-align: center;
								border-right: 1px solid #000;
								border-bottom: 1px solid #000;

								button {
									background-color: #fff;

									svg {
										display: flex;
									}
								}

								svg {
									cursor: pointer;
								}
							}
						}
					}
				}

				.btn-wrap {
					position: relative;

					width: 100%;
					padding: 0 5px;

					text-align: right;

					button {
						margin: 0 5px;
						padding: 9 5px;
						height: 30px;

						border: 1px solid #000;

						background-color: #fff;
					}
				}
			}

			.input {
				flex: none;
				width: 320px;
			}
		}
	}
}
</style>
