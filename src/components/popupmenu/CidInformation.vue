<script setup>
const state = ref('close');
</script>

<template>
	<div class="cid-call-wrap">
		<div class="cid-popup cid-call-popup" v-if="state === 'close'" v-on:click="state = 'open'">
			<h2>통화내역</h2>
		</div>

		<div class="cid-popup cid-call-popup-detail" v-if="state === 'open'">
			<h2 v-on:click="state = 'close'">통화내역</h2>
			<div class="call-list">
				<table>
					<colgroup>
						<col width="50px" />
						<col width="100px" />
						<col width="80px" />
						<col width="60px" />
						<col width="50px" />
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
						<tr></tr>
					</tbody>
				</table>
			</div>
		</div>
	</div>
</template>

<style scoped>
.cid-call-wrap {
	position: absolute;
	left: 30px;
	bottom: 50px;

	color: #000;
	border: 2px solid #000;
	background: #1ec800;

	border-radius: 5px;

	z-index: 999999;

	.cid-popup {
		h2 {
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

	.cid-call-popup-detail {
		.call-list {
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
