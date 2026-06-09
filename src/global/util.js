export default {
	install(app) {
		const util = {
			setEvent(type, ele, fn) {
				ele.addEventListener(type, fn);
			},
			toFieldkind(arr, val) {
				for (let i = 0; i < arr.length; i++) {
					if (arr[i].cfk_code == val) return arr[i].cfk_name;
				}

				return '미지정';
			},
			toPart(arr, val) {
				for (let i = 0; i < arr.length; i++) {
					if (arr[i].cpu_code == val) return arr[i].cpu_name;
				}

				return '미지정';
			},
			toOpcode(arr, val) {
				for (let i = 0; i < arr.length; i++) {
					if (arr[i].cop_code == val) return arr[i].cop_name;
				}

				return '미지정';
			},
			toDoctor(arr, val) {
				for (let i = 0; i < arr.length; i++) {
					if (arr[i].bdt_license == val) return arr[i].bdt_docname;
				}

				return '미지정';
			},
			toUsrmngr(arr, val) {
				for (let i = 0; i < arr.length; i++) {
					if (arr[i].xur_id == val) return arr[i].xur_name;
				}

				return '미지정';
			},
			toJongInfo(arr, val) {
				let name = null;

				try {
					arr.forEach(obj => {
						if (obj.bji_code == val) {
							name = obj.bji_name;

							throw new Error('stop');
						}
					});
				} catch (e) {
					//console.log(e)
				}

				return name;
			},
			toDepartment(arr, val) {
				for (let i = 0; i < arr.length; i++) {
					if (arr[i].idx == val) return arr[i].name;
				}

				return '';
			},
			getColor(val) {
				let code = parseInt(val).toString(16);
				if (code.length == 4) code = '00' + code;
				code = code.split('').reverse().join('');
				let backgroundColor = '#' + code;
				let color = '#000';

				if (code == 'ff00ff' || code == '0c0c0c') color = '#fff';

				return { fontColor: color, backgroundColor: backgroundColor };
			},
			stringToHex(str) {
				let hex = '';
				for (let i = 0; i < str.length; i++) {
					hex += str.charCodeAt(i).toString(16).padStart(2, '0');
				}
				return hex;
			},
			serialize(form) {
				let rtnData = {};

				form.querySelectorAll('[name]').forEach(ele => {
					rtnData[ele.getAttribute('name')] = ele.value;
				});

				return rtnData;
			},
			setSearchWord(word, content) {
				if (word == '') return content;
				content = content.replaceAll(word, '<span class="word">' + word + '</span>');

				return content;
			},
			getTimeSchedule(openTime, closeTime, period = 30) {
				let intOpen = Number(openTime);
				let intClose = Number(closeTime);

				let tempArrTime = [];

				for (let i = intOpen; i < intClose; i = i + 10) {
					let tempTime = String(i).padStart(4, '0');
					let minute = tempTime.substring(2, 4);
					if (minute > 50) continue;
					if (minute % period != 0) continue;

					let hour = tempTime.substring(0, 2);
					let min = tempTime.substring(2, 4);

					// let gubun = "오전"
					// if(hour > 12) {
					//     gubun = "오후"
					//     hour = hour - 12
					// }

					let tempObj = {};
					tempObj.idx = String(hour).padStart(2, '0') + min;
					tempObj.time = ' ' + String(hour).padStart(2, '0') + ':' + min;

					tempArrTime.push(tempObj);
				}

				return tempArrTime;
			},
			createDiv(propObj) {
				const div = document.createElement('div');
				div.classList.add('tempCell');

				div.style.top = propObj.y + 'px';
				div.style.left = propObj.x + 'px';
				div.style.width = propObj.width + 'px';
				div.style.height = propObj.height + 'px';

				document.body.append(div);
			},
			createTemp(propObj) {
				const div = document.createElement('div');
				div.classList.add('tempCell');

				div.style.top = propObj.y + 'px';
				div.style.left = propObj.x + 'px';
				div.style.width = propObj.width + 'px';
				div.style.height = propObj.height + 'px';

				document.querySelector('.schedule-wrap').append(div);
			},
			getCursorCell(arrCell, posObj) {
				let posCell = null;
				try {
					arrCell.forEach((cell, index) => {
						let propCell = cell.getBoundingClientRect();

						let cellX = propCell.x;
						let cellWidth = propCell.width;
						let cellY = propCell.y;
						let cellHeight = propCell.height;

						if (cellX < posObj.x && cellX + cellWidth > posObj.x && cellY < posObj.y && cellY + cellHeight > posObj.y) {
							posCell = cell;

							throw new Error('stop loop');
						}
					});
				} catch (error) {
					//console.log(error)
				}

				return posCell;
			},
			getCursorHead(selectedCell, arrRoom, arrTime) {
				let propSelectedCell = selectedCell.getBoundingClientRect();

				let arrCell = [];

				arrRoom.forEach((cell, index) => {
					let propRoomCell = cell.getBoundingClientRect();

					if (propSelectedCell.x <= propRoomCell.x && propSelectedCell.x + propSelectedCell.width > propRoomCell.x + 1) {
						arrCell.push(cell);
					}
				});

				arrTime.forEach((cell, index) => {
					let propTimeCell = cell.getBoundingClientRect();

					if (propSelectedCell.y <= propTimeCell.y && propSelectedCell.y + propSelectedCell.height > propTimeCell.y + 1) {
						arrCell.push(cell);
					}
				});

				return arrCell;
			},
			isPointInsideElement(pos, element) {
				const rect = element.getBoundingClientRect();
				return pos.x >= rect.left && pos.x <= rect.right && pos.y >= rect.top && pos.y <= rect.bottom;
			},
			getPositionCell(pos, arrCell) {
				let rtnCell = null;
				arrCell.forEach((cell, index) => {
					let propCell = cell.getBoundingClientRect();

					if (
						pos.x >= propCell.x &&
						pos.x <= propCell.x + propCell.width &&
						pos.y >= propCell.y &&
						pos.y <= propCell.y + propCell.height
					) {
						rtnCell = cell;
					}
				});

				return rtnCell;
			},
			getSelectedCell(selectedCell, arrCell) {
				let propSelectedCell = selectedCell.getBoundingClientRect();

				let arrSelectedCell = [];

				arrCell.forEach((cell, index) => {
					let propCell = cell.getBoundingClientRect();

					if (
						propSelectedCell.x <= propCell.x &&
						propSelectedCell.x + propSelectedCell.width > propCell.x + 1 &&
						propSelectedCell.y <= propCell.y &&
						propSelectedCell.y + propSelectedCell.height > propCell.y + 1
					) {
						arrSelectedCell.push(cell);
					}
				});

				return arrSelectedCell;
			},
			arrRemove(arr, val) {
				for (let i = 0; i < arr.length; i++) {
					if (arr[i] === val) {
						arr.splice(i, 1);
						i--;
					}
				}

				return arr;
			},
			generateRandom12DigitNumber() {
				return Math.floor(Math.random() * 9_000_000_000_000) + 1_000_000_000_000;
			},
			getYearsArray(startYear) {
				const currentYear = new Date().getFullYear();
				const years = [];

				for (let year = startYear; year <= currentYear; year++) {
					years.push(year);
				}

				return years.reverse();
			},
			getDaysArray(year, month) {
				// month는 1부터 12까지, Date에서는 0부터 11까지이므로 -1 처리
				const date = new Date(year, month, 0);
				const daysInMonth = date.getDate();
				const days = [];

				for (let day = 1; day <= daysInMonth; day++) {
					days.push(day);
				}

				return days;
			},
		};

		app.provide('util', util);
	},
};
