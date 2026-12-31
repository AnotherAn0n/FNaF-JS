const screenBtn = document.getElementById("screen-btn");
const lookBtn = document.getElementById("look-btn");
const background = document.getElementById("bg");
const camBtns = document.getElementsByClassName("screen__map__btn");
const enemyBox = document.getElementById("enemy-box");
const flashBtn = document.getElementById("flash-btn");
const flashEff = document.getElementById("flash-effect");
const staticEff = document.getElementById("static-effect");
const storeABtn = document.getElementById("door-a-btn");
const storeBBtn = document.getElementById("door-b-btn");
const options = document.getElementsByClassName("menu__option");
const gmanBtn = document.getElementById("gman-btn");
const timer = document.getElementById("timer-display");
const minigameBtn = document.getElementById("minigame-btn");

class UtilsClass {
	randInt(max) {
		return Math.floor(Math.random() * max);
	}
}
class RoomClass {
	isLookingAtPc = 1;
	energy = 1000;
	updateInterval;
	timeInterval;
	time = 0;
	start() {
		this.updateInterval = setInterval(() => {
			this.update();
		}, 1000);
		this.timeInterval = setInterval(() => {
			this.updateTime();
		}, 60000);
	}
	look() {
		lookBtn.classList.toggle("pc");
		minigameBtn.classList.toggle("active");
		if (!this.isLookingAtPc) {
			background.innerHTML =
				'<video class="look-transition video pos-a" src="./videos/door_to_pc.mp4" autoplay muted nofullscreen></video>';
			setTimeout(() => {
				background.style.backgroundImage = "url('./img/pc.jpg')";
			}, 900);
			setTimeout(() => {
				background.querySelector("video").outerHTML = "";
				this.isLookingAtPc ^= 1;
			}, 1000);
		} else {
			background.innerHTML =
				'<video class="look-transition video pos-a" src="./videos/pc_to_door.mp4" autoplay muted nofullscreen></video>';
			setTimeout(() => {
				background.style.backgroundImage = "url('./img/door.jpg')";
			}, 900);
			setTimeout(() => {
				background.querySelector("video").outerHTML = "";
				this.isLookingAtPc ^= 1;
			}, 1000);
		}
	}
	stop() {
		clearInterval(this.updateInterval);
		clearInterval(this.timeInterval);
	}
	update() {
		if (this.energy > 0) {
			const screenUp = Map.screen.classList.contains("active");
			const closedA = Map.doorA;
			const closedB = Map.doorB;

			const energyLoss = 1 * (screenUp + 1) * (closedA + 1) * (closedB + 1);
			this.energy -= energyLoss;
			if (this.energy < 0) {
				this.energy = 0;
			}
			document.getElementById("battery-display").textContent =
				`${this.energy / 10}%`;
		} else {
			Map.screen.classList.add("disabled");
		}
	}
	updateTime() {
		this.time++;
		timer.textContent = `${this.time}p.m.`;
		if (this.time >= 6) {
			Map.stop("won");
		}
	}
	gman() {
		const gmanBox = document.getElementById("gman-box");
		gmanBox.innerHTML =
			'<video class="gman-void pos-a video" src="./videos/gman-void.mp4" nofullscreen autoplay muted></video>';
		const gman = Map.enemies[0];
		gman.current_cam = "timeout";
		Map.moveEnemy("center", "timeout", gman);
		setTimeout(() => {
			gmanBox.innerHTML = "";
		}, 3000);
	}
}
class MapClass {
	cam = "store_a";
	screen = document.getElementById("screen");
	camTitle = document.getElementById("cam-title");
	doorA = 0;
	doorB = 0;
	enemies = [
		{
			name: "G-man",
			id: "gman",
			current_cam: "void",
			current_pos: 1,
			level: 5,
			interval: null,
			desc: "G-man will try to enter your office. You can slow him down by looking at him. If he's before your door on camera 'center', look at the office door.",
			map: {
				timeout: { options: ["wing_b"], positions: 4 },
				void: { options: ["wing_b"], positions: 1 },
				wing_b: { options: ["center"], positions: 3 },
				center: { options: ["office"], positions: 1 },
			},
		},
		{
			name: "Dr. Kleiner",
			id: "kleiner",
			current_cam: "void",
			current_pos: 1,
			level: 5,
			interval: null,
			desc: "Dr. Kleiner will try to get into the backroom via the back alley. Flash the camera light to get rid of him.",
			map: {
				timeout: { options: ["back_alley"], positions: 4 },
				void: { options: ["back_alley"], positions: 1 },
				back_alley: { options: ["office"], positions: 4 },
			},
		},
		{
			name: "Metrocop",
			id: "metrocop",
			current_cam: "void",
			current_pos: 1,
			level: 5,
			interval: null,
			desc: "The metrocop will attempt to enter the backroom via the two shops. If nearby, close the shop door.",
			map: {
				timeout: { options: ["wing_a"], positions: 4 },
				void: { options: ["wing_a", "wing_b"], positions: 1 },
				wing_a: {
					options: ["store_a", "store_a", "store_a", "center"],
					positions: 4,
				},
				center: { options: ["wing_a", "wing_b"], positions: 2 },
				wing_b: {
					options: ["store_b", "store_b", "store_b", "center"],
					positions: 4,
				},
				store_a: { options: ["office"], positions: 3 },
				store_b: { options: ["office"], positions: 2 },
			},
		},
	];
	rooms = {
		void: { gman: 1, kleiner: 1, metrocop: 1 },
		store_a: {},
		store_b: {},
		wing_a: {},
		wing_b: {},
		center: {},
		back_alley: {},
		timeout: {},
	};
	stop(lostTo) {
		if (lostTo == "won") {
			document.getElementById("game").classList.remove("active");
			document.getElementById("victory-screen").classList.add("active");
		} else {
			document.getElementById("game").classList.remove("active");
			document.getElementById("menu").classList.add("active");
			const gameOverScreen = document.getElementById("game-over");
			gameOverScreen.classList.add("active");
			Room.stop();
			switch (lostTo.id) {
				case "metrocop":
					if (lostTo.current_cam == "store_a") {
						gameOverScreen.style.backgroundImage = `url('./img/game-over/${lostTo.id}_a.jpg')`;
					} else {
						gameOverScreen.style.backgroundImage = `url('./img/game-over/${lostTo.id}_b.jpg')`;
					}
					break;
				default:
					gameOverScreen.style.backgroundImage = `url('./img/game-over/${lostTo.id}.jpg')`;
					break;
			}
			document.getElementById("enemy-desc").textContent = lostTo.desc;
			document.getElementById("enemy-name").textContent =
				`Lost to: ${lostTo.name}`;
		}
		Room.stop();
		this.enemies.forEach((enemy) => {
			clearInterval(enemy.interval);
		});
	}
	backUp(enemy) {
		if (enemy.current_cam != "timeout" && enemy.current_cam != "void") {
			const coinflips = Utils.randInt(4);
			if (coinflips == 0) {
				if (enemy.current_pos > 1) {
					enemy.current_pos--;
					this.rooms[enemy.current_cam][enemy.id]--;
					this.showRoom(this.cam);
				} else {
					this.resetEnemy(enemy);
					enemy.current_cam = "timeout";
					enemy.current_pos = 1;
				}
			} else {
				console.log("Try again");
			}
		}
	}
	flash() {
		flashEff.classList.add("active");
		setTimeout(() => {
			flashEff.classList.remove("active");
		}, 100);
	}
	resetEnemy(enemy) {
		this.moveEnemy(enemy.current_cam, "timeout", enemy);
		this.showRoom(this.cam);
	}
	moveEnemy(from, to, enemy) {
		console.log(`${enemy.name}: ${from} -> ${to}`);
		delete this.rooms[from][enemy.id];
		this.rooms[to][enemy.id] = 1;
	}
	update(enemy) {
		const start = enemy.current_cam;
		const camPos = enemy.current_pos;
		const numOfPos = enemy.map[start]["positions"];
		//if an enemy is in timeout it cannot skip a turn
		//so the time of absence is constant
		if (enemy.current_cam == "timeout") {
			if (camPos >= numOfPos) {
				//no other pos in cam
				//move to next camera

				const possibilities = enemy.map[start]["options"];
				const rand = Utils.randInt(possibilities.length);
				const end = possibilities[rand];
				enemy.current_cam = end;
				enemy.current_pos = 1;
				this.moveEnemy(start, end, enemy);
			} else {
				//move to next pos
				this.rooms[start][enemy.id]++;
				enemy.current_pos++;
				console.log(`${enemy.name} moved to next position on cam`);
			}
			if (this.cam == enemy.current_cam) {
				this.showRoom(this.cam);
			}
		} else {
			const coinflip = Utils.randInt(2);
			if (coinflip == 1) {
				switch (enemy.id) {
					case "gman":
						// gman can't move if the camera is looking at him
						if (start == this.cam) {
							console.log("Blocked");
							return;
						}
				}
				//check if enemy has more positions in current camera
				if (camPos >= numOfPos) {
					//no other pos in cam
					//move to next camera

					const possibilities = enemy.map[start]["options"];
					const rand = Utils.randInt(possibilities.length);
					const end = possibilities[rand];
					if (end != "office") {
						enemy.current_cam = end;
						enemy.current_pos = 1;
						this.moveEnemy(start, end, enemy);
						if (start == this.cam) {
							this.showRoom(start);
						}
						this.static(start);
					} else {
						let safe = false;
						switch (enemy.id) {
							case "metrocop":
								if (enemy.current_cam == "store_a" && this.doorA == 1) {
									safe = true;
								}
								if (enemy.current_cam == "store_b" && this.doorB == 1) {
									safe = true;
								}
								break;
							default:
								break;
						}
						if (safe) {
							this.resetEnemy(enemy);
							enemy.current_cam = "timeout";
							enemy.current_pos = 1;
						} else {
							console.log(`${enemy.name} has entered the office!`);
							this.stop(enemy);
						}
					}
				} else {
					//move to next pos
					this.rooms[start][enemy.id]++;
					enemy.current_pos++;
					console.log(`${enemy.name} moved to next position on cam`);
				}
				if (this.cam == enemy.current_cam) {
					this.showRoom(this.cam);
				}
			} else {
				console.log(`${enemy.name} didn't move`);
				return;
			}
		}
	}
	setUp(enemyLevels) {
		let i = 0;
		this.enemies.forEach((enemy) => {
			enemy.level = enemyLevels[i];
			if (enemyLevels[i] == undefined || enemyLevels[i] == 0) {
				console.log(`${enemy.name} isn't activated.`);
			} else {
				const intervalTime = enemy.level * 5000;
				enemy.interval = setInterval(() => {
					this.update(enemy);
				}, intervalTime);
			}
			i++;
		});
	}
	toggleScreen() {
		this.screen.classList.toggle("active");
		this.showRoom(this.cam);
	}
	handleRoomEnemies(name) {
		const room = this.rooms[name];
		enemyBox.innerHTML = "";
		this.enemies.forEach((enemy) => {
			const id = enemy.id;
			const isInRoom = id in room;
			if (isInRoom) {
				const pos = room[id];
				const el = `<div class="screen__enemy pos-a full-cover image" style="background-image: url('./img/${enemy.id}/${name}_${pos}.png');"></div>`;
				enemyBox.innerHTML += el;
			} else {
				return;
			}
		});
	}
	initiateFlashBtn() {
		flashBtn.classList.add("active");
	}
	removeFlashBtn() {
		flashBtn.classList.remove("active");
	}
	static(camName) {
		if (camName == this.cam) {
			staticEff.classList.add("active");
			setTimeout(() => {
				staticEff.classList.remove("active");
			}, 200);
		} else {
			return;
		}
	}
	handleRoomDoors(name) {
		let isClosed;
		switch (name) {
			case "store_a":
				isClosed = this.doorA == 1;
				storeABtn.classList.add("active");
				break;
			case "store_b":
				isClosed = this.doorB == 1;
				storeBBtn.classList.add("active");
		}
		if (isClosed) {
			const el = `<div class="screen__enemy pos-a full-cover image" style="background-image: url('./img/${name}_door.png');"></div>`;
			enemyBox.innerHTML += el;
		}
	}
	removeDoorBtns() {
		storeABtn.classList.remove("active");
		storeBBtn.classList.remove("active");
	}
	showRoom(name) {
		this.removeFlashBtn();
		this.cam = name;
		const room = this.rooms[name];
		this.screen.style.backgroundImage = `url('./img/cameras/${name}.jpg')`;
		this.camTitle.textContent = name;
		this.handleRoomEnemies(name);
		this.static(name);
		this.removeDoorBtns();
		// room specific
		switch (name) {
			case "back_alley":
				this.initiateFlashBtn();
				break;
			case "store_a":
				this.handleRoomDoors(name);
				break;
			case "store_b":
				this.handleRoomDoors(name);
				break;
			default:
				break;
		}
	}
}

class GameClass {
	interval = null;
	constructor() {
		this.interval = setInterval(this.update, 100);
	}
	update() {
		if (Map.enemies[0].current_cam == "center" && !Room.isLookingAtPc) {
			gmanBtn.classList.add("active");
		} else {
			gmanBtn.classList.remove("active");
		}
	}
	load() {
		//load all images and videos into memory so that they appear immiediately
		//when needed
		const memory = document.getElementById("memory");
		// enemies on cams and their game over screens
		Map.enemies.forEach((enemy) => {
			switch (enemy.id) {
				case "metrocop":
					memory.innerHTML += `<img src='./img/game-over/metrocop_a.jpg'>`;
					memory.innerHTML += `<img src='./img/game-over/metrocop_b.jpg'>`;
					break;
				default:
					memory.innerHTML += `<img src='./img/game-over/${enemy.id}.jpg'>`;
					break;
			}
			Object.keys(enemy.map).forEach((room) => {
				if (room != "void" && room != "timeout") {
					for (let i = 1; i <= enemy.map[room].positions; i++) {
						memory.innerHTML += `<img src='./img/${enemy.id}/${room}_${i}.png'>`;
					}
				}
			});
		});
		//cams
		Object.keys(Map.rooms).forEach((room) => {
			if (room != "void" && room != "timeout") {
				memory.innerHTML += `<img src='./img/cameras/${room}.jpg'>`;
			}
		});
		//the rest
		memory.innerHTML += `<img src='./img/pc.jpg'>`;
		memory.innerHTML += `<img src='./img/door.jpg'>`;
		memory.innerHTML += `<img src='./img/map.png'>`;
		memory.innerHTML += `<img src='./img/store_a_door.png'>`;
		memory.innerHTML += `<img src='./img/store_b_door.png'>`;
		memory.innerHTML += `<img src='./img/shield.png'>`;

		//videos
		memory.innerHTML += `<video src="./videos/static.mp4" nofullscreen muted></video>`;
		memory.innerHTML += `<video src="./videos/door_to_pc.mp4" nofullscreen muted></video>`;
		memory.innerHTML += `<video src="./videos/pc_to_door.mp4" nofullscreen muted></video>`;
		memory.innerHTML += `<video src="./videos/static.mp4" nofullscreen muted></video>`;
		memory.outerHTML = "";
	}
}

class MinigameClass {
	questions = [];
	mainEl = document.getElementById("minigame");
	nOfQuestions = 8;
	nOfAnswers = {
		correct: 0,
		false: 0,
	};
	screen = document.getElementById("minigame-screen");
	toggleScreen() {
		Minigame.screen.classList.toggle("active");
		lookBtn.classList.toggle("active");
		screenBtn.classList.toggle("active");
	}
	generateQuestion() {
		const a = Utils.randInt(9) + 1;
		const b = Utils.randInt(9) + 1;
		const isAdding = Utils.randInt(2);
		let res = a;
		let oper;
		if (isAdding) {
			res += b;
			oper = "+";
		} else {
			res -= b;
			oper = "-";
		}

		if (res < 0) {
			res *= -1;
		} else if (res > 9) {
			res -= 10;
		}
		return [a, b, oper, res];
	}
	reset() {
		this.mainEl.innerHTML = "";
		this.questions = [];
		this.nOfAnswers.correct = 0;
		this.nOfAnswers.false = 0;
		this.generate(this.nOfQuestions);
	}
	finish() {
		//all are correct - give some boost
		if (this.nOfAnswers.correct == this.questions.length) {
			Room.energy += 50;
		}
		this.reset();
	}
	checkEq(answer, index) {
		const question = Minigame.questions[index];
		if (answer == question[3]) {
			Minigame.nOfAnswers.correct++;
			return true;
		} else {
			Minigame.nOfAnswers.false++;
			return false;
		}
	}
	checkIfFinished() {
		if (
			this.nOfAnswers.correct + this.nOfAnswers.false ==
			this.questions.length
		) {
			this.finish();
		}
	}
	disableRow(rowN) {
		const digits = this.mainEl.querySelectorAll(`[data-row~="${rowN}"]`);
		digits.forEach((digit) => {
			digit.removeEventListener("click", this.check);
		});
	}
	check(e) {
		const index = e.target.dataset.row;
		const isTrue = Minigame.checkEq(e.target.textContent, index);
		Minigame.disableRow(index);
		Minigame.checkIfFinished();
		if (isTrue) {
			e.target.classList.add("minigame__digit--correct");
		} else {
			e.target.classList.add("minigame__digit--false");
		}
	}
	generate(n) {
		for (let i = 0; i < n; i++) {
			const row = document.createElement("div");
			row.classList.add("minigame__row");
			row.id = `minigame-row${i + 1}`;

			const questionRaw = this.generateQuestion();
			this.questions.push(questionRaw);
			const a = questionRaw[0];
			const b = questionRaw[1];
			const oper = questionRaw[2];

			for (let j = 0; j < 10; j++) {
				const digit = document.createElement("div");
				digit.classList.add("minigame__digit");
				digit.textContent = j;
				digit.dataset.row = i;
				row.append(digit);
				digit.addEventListener("click", Minigame.check);
			}

			const questionEl = document.createElement("div");
			questionEl.classList.add("minigame__question");
			questionEl.textContent = `${a}${oper}${b}`;
			row.append(questionEl);
			this.mainEl.append(row);
		}
		this.nOfQuestions = n;
	}
}

function start(e) {
	document.getElementById("game").classList.add("active");
	document.getElementById("menu").classList.remove("active");
	Room.start();
	switch (e.target.id) {
		case "day1":
			Map.setUp([0, 3, 2]);
			break;
		case "day2":
			Map.setUp([3, 2, 1]);
			break;
		case "day3":
			Map.setUp([1, 1, 1]);
			break;
	}
}

const Utils = new UtilsClass();
const Room = new RoomClass();
const Map = new MapClass();
const Game = new GameClass();
const Minigame = new MinigameClass();

for (const btn of camBtns) {
	btn.addEventListener("click", (e) => {
		const name = e.target.id.slice(4);
		Map.showRoom(name);
	});
}

for (const option of options) {
	option.addEventListener("click", start);
}

screenBtn.addEventListener("pointerenter", () => {
	Map.toggleScreen();
});
lookBtn.addEventListener("pointerenter", () => {
	Room.look();
});
flashBtn.addEventListener("click", () => {
	Map.backUp(Map.enemies[1]);
	Map.flash();
});
storeABtn.addEventListener("click", () => {
	Map.doorA ^= 1;
	Map.showRoom(Map.cam);
});
storeBBtn.addEventListener("click", () => {
	Map.doorB ^= 1;
	Map.showRoom(Map.cam);
});
gmanBtn.addEventListener("click", Room.gman);
minigameBtn.addEventListener("pointerenter", Minigame.toggleScreen);

Minigame.generate(8);
Game.load();
