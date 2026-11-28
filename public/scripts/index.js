//タスク追加ボタンをクリックしたとき
document.querySelector("#add-button").addEventListener(
  "click",
  function () {
    const taskName = document.querySelector("#add-task-name").value;
    const taskDetail = document.querySelector("#add-task-detail").value;

    if (taskName.trim() === "" || taskDetail.trim() === "") {
      window.alert("タスク名とタスク内容を入力してください。");
      return;
    }

    addTask(taskName, taskDetail);
    displayTasks();
  },
  false,
);

//タスクの表示ボタンをクリックしたとき
document.querySelector("#display-button").addEventListener(
  "click",
  function () {
    displayTasks();
  },
  false,
);

//更新ボタンをクリックしたとき
document.querySelector("#update-button").addEventListener(
  "click",
  function () {
    const taskId = document.querySelector(".update-modal").dataset.id;
    const taskName = document.querySelector("#update-task-name").value;
    const taskDetail = document.querySelector("#update-task-detail").value;

    if (
      taskId.trim() === "" ||
      taskName.trim() === "" ||
      taskDetail.trim() === ""
    ) {
      window.alert("情報が不足しています");
      return;
    }

    updateTask(taskId, taskName, taskDetail);
    displayTasks();

    document.querySelector(".modal-bk").classList.add("hidden");
    document.querySelector(".update-modal").classList.add("hidden");
  },

  false,
);

//削除ボタンをクリックしたとき
document.querySelector("#delete-button").addEventListener(
  "click",
  function () {
    const taskId = document.querySelector(".update-modal").dataset.id;

    deleteTask(taskId);
    displayTasks();

    document.querySelector(".modal-bk").classList.add("hidden");
    document.querySelector(".update-modal").classList.add("hidden");
  },
  false,
);

//それぞれのタスクをクリックしたとき
document.querySelector("#task-lists").addEventListener(
  "click",
  function (e) {
    const tr = e.target.closest(".tasks-table tr");

    if (!tr || !this.contains(tr) || !tr.dataset.id) {
      return;
    }

    const taskId = tr.dataset.id;
    const taskName = tr.querySelector("td:nth-child(1)").textContent;
    const taskDetail = tr.querySelector("td:nth-child(2)").textContent;

    document.querySelector(".update-modal").dataset.id = taskId;
    document.querySelector("#update-task-name").value = taskName;
    document.querySelector("#update-task-detail").value = taskDetail;
    document.querySelector(".update-modal").classList.remove("hidden");
    document.querySelector(".modal-bk").classList.remove("hidden");
  },
  false,
);

//更新・削除モーダルの背景をクリックしたとき
document.querySelector(".modal-bk").addEventListener(
  "click",
  function () {
    this.classList.add("hidden");
    document.querySelector(".update-modal").classList.add("hidden");
  },
  false,
);

//タスクの追加
async function addTask(taskName, taskDetail) {
  const res = await fetch("/api/add", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      taskName: taskName,
      taskDetail: taskDetail,
    }),
  });

  if (!res.ok) {
    window.alert("タスクの追加に失敗しました");
    return;
  }
}

//タスクの全取得
async function displayTasks() {
  const res = await fetch("/api/all", {
    method: "GET",
  });

  if (!res.ok) {
    window.alert("タスクの取得に失敗しました");
    return;
  }

  const tasks = await res.json();

  if (tasks) {
    const taskLists = document.querySelector("#task-lists");
    const table = document.createElement("table");
    table.classList.add("tasks-table");
    const trHead = document.createElement("tr");
    const thName = document.createElement("th");
    thName.textContent = "タスク名";
    const thDetail = document.createElement("th");
    thDetail.textContent = "タスク内容";
    trHead.append(thName);
    trHead.append(thDetail);
    table.append(trHead);

    for (const task of tasks) {
      const tr = document.createElement("tr");
      tr.dataset.id = task.id;
      const name = document.createElement("td");
      name.textContent = task.taskName;
      const detail = document.createElement("td");
      detail.textContent = task.taskDetail;
      tr.append(name);
      tr.append(detail);
      table.append(tr);
    }

    taskLists.replaceChildren(table);
  }
}

//タスクの更新
async function updateTask(taskId, taskName, taskDetail) {
  const res = await fetch("/api/update", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      taskId: taskId,
      taskName: taskName,
      taskDetail: taskDetail,
    }),
  });

  if (!res.ok) {
    console.log("タスクの更新に失敗しました");
    return;
  }
}

//タスクの削除
async function deleteTask(taskId) {
  const res = await fetch("/api/delete", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      taskId: taskId,
    }),
  });

  if (!res.ok) {
    console.log("タスクの削除に失敗しました");
    return;
  }
}
