const express = require("express");
const path = require("node:path");
const db = require("./database");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

console.log(path.join(__dirname, "public"));

//GETリクエスト
app.get("/api/all", (req, res) => {
  const tasks = db.prepare("SELECT * FROM tasks ORDER BY id").all();
  res.json(tasks);
});

//POSTリクエスト
app.post("/api/add", (req, res) => {
  const taskName = req.body?.taskName;
  const taskDetail = req.body?.taskDetail;

  if (typeof taskName !== "string" || typeof taskDetail !== "string") {
    return res.status(400).json({ error: "タスク名を入力してください" });
  }

  const result = db
    .prepare("INSERT INTO tasks (taskName,taskDetail) VALUES (?,?)")
    .run(taskName.trim(), taskDetail.trim());

  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(result.lastInsertRowid);

  res.status(201).json({
    ...task,
  });
});

//PUTリクエスト
app.put("/api/update", (req, res) => {
  const id = Number(req.body?.taskId);
  const { taskName, taskDetail } = req.body ?? {};

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({
      error: "有効なIDを指定してください",
    });
  }

  if (
    typeof taskName !== "string" ||
    taskName.trim() === "" ||
    typeof taskDetail !== "string" ||
    taskDetail.trim() === ""
  ) {
    return res.status(400).json({
      error: "有効なタスク名と完了状態を指定してください",
    });
  }

  const result = db
    .prepare("UPDATE tasks SET taskName = ?,taskDetail = ? WHERE id = ?")
    .run(taskName.trim(), taskDetail.trim(), id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: "タスクが見つかりません",
    });
  }

  res.status(200).json({
    message: "タスクの更新に成功しました",
  });
});

//DELETEリクエスト
app.delete("/api/delete", (req, res) => {
  const id = Number(req.body?.taskId);

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({
      error: "有効なIDを指定してください",
    });
  }

  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: "タスクが見つかりません",
    });
  }

  res.status(204).send();
});

app.listen(3000, () => {
  console.log("サーバーが起動しました");
});
