<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import IconClose from '../icons/IconClose.vue';

const storeSetting = settingStore();

const arrItem = ref([]);

onMounted(() => {
	arrItem.value = storeSetting.treatementItem;
});

const actionSearch = name => {
	let arrTemp = storeSetting.treatementItem;
	let search = new RegExp(name, 'i');

	arrItem.value = arrTemp.filter(elem => {
		return search.test(elem.item_name) || search.test(elem.item_detail_name);
	});
};

const fnTrMouseEnter = e => {
	e.target.classList.add('active');
};

const fnTrMouseLeave = e => {
	e.target.classList.remove('active');
};

const fnTrMouseClick = obj => {
	emit('selectItem', obj);
};

let emit = defineEmits(['modalClose', 'selectItem']);
defineExpose({ actionSearch });
</script>

<template>
	<div class="search-treatement-item-wrap">
		<div class="btn-wrap">
			<div class="close">
				<IconClose v-on:click="emit('modalClose', {})" />
			</div>
		</div>
		<div class="scroll-wrap">
			<table>
				<colgroup>
					<col width="150px" />
					<col width="*" />
				</colgroup>
				<thead>
					<tr>
						<th>항목(대)</th>
						<th>항목(소_)</th>
					</tr>
				</thead>
				<tr
					v-for="item in arrItem"
					v-on:mouseenter="fnTrMouseEnter"
					v-on:mouseleave="fnTrMouseLeave"
					v-on:click="fnTrMouseClick(item)"
				>
					<td>
						{{ item.item_name }}
					</td>
					<td>
						{{ item.item_detail_name }}
					</td>
				</tr>
				<tr v-if="arrItem.length == 0">
					<td colspan="2">일치하는 진료항목이 없습니다.</td>
				</tr>
			</table>
		</div>
	</div>
</template>

<style scoped>
.search-treatement-item-wrap {
	box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

	z-index: 9;
	position: absolute;

	top: 27px;
	right: 0;

	width: 370px;

	padding: 0 5px 5px 5px;

	border: 1px solid #000;

	background-color: #fff;

	.btn-wrap {
		padding: 3px 15px 5px 10px;
		text-align: right;

		.close {
			display: inline-block;
			cursor: pointer;
		}
	}

	.scroll-wrap {
		max-height: 239px;
		overflow-y: auto;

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
				cursor: pointer;

				th,
				td {
					text-align: center;
					border-right: 1px solid #000;
					border-bottom: 1px solid #000;

					button {
						display: flex;
						margin: 0 auto;
						height: auto;

						align-items: center;
						padding: 0;
						border: 1px solid #000;

						background-color: #fff;
						cursor: pointer;
					}
				}

				&.active {
					background-color: #f1f1f1;
				}

				td {
					height: 33px;
				}
			}
		}
	}
}
</style>
