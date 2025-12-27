"use client";

import * as React from "react";
import { useAppData } from "@/lib/appDataContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { uuid } from "@/lib/uuid";

export default function SettingsPage() {
  const { data, setTeams, setAllowNegative, resetMatch } = useAppData();

  const [teams, setTeamsState] = React.useState(
    data.settings.teams.map((t) => ({ ...t }))
  );
  const [allowNegative, setAllowNegativeState] = React.useState(data.settings.allowNegative);

  React.useEffect(() => {
    setTeamsState(data.settings.teams.map((t) => ({ ...t })));
    setAllowNegativeState(data.settings.allowNegative);
  }, [data.settings]);

  const handleSave = () => {
    setTeams(teams);
    setAllowNegative(allowNegative);
    alert("設定已儲存！");
  };

  const handleAddTeam = () => {
    const newTeamId = String.fromCharCode(65 + teams.length); // A, B, C, D...
    const newTeam = {
      id: newTeamId,
      name: `${newTeamId}隊`,
    };
    setTeamsState([...teams, newTeam]);
  };

  const handleRemoveTeam = (index: number) => {
    if (teams.length <= 1) {
      alert("至少需要保留一隊！");
      return;
    }
    if (confirm(`確定要刪除「${teams[index].name}」嗎？`)) {
      setTeamsState(teams.filter((_, i) => i !== index));
    }
  };

  const handleTeamNameChange = (index: number, name: string) => {
    const newTeams = [...teams];
    newTeams[index] = { ...newTeams[index], name };
    setTeamsState(newTeams);
  };

  const handleResetGame = () => {
    if (
      confirm(
        "確定要重置比賽嗎？這會清空所有分數和計分紀錄，但題庫不會受影響。此操作無法復原。"
      )
    ) {
      resetMatch();
      alert("比賽已重置！");
    }
  };

  return (
    <div className="min-h-screen text-zinc-900">
      <main className="mx-auto w-full max-w-4xl px-4 py-6">
        <div className="mb-6">
          <h1 className="text-4xl font-black tracking-tight">設定</h1>
          <p className="mt-2 text-zinc-600">管理隊伍名稱、比賽狀態</p>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tight">隊伍設定</h2>
              <Button variant="secondary" size="sm" onClick={handleAddTeam}>
                + 新增隊伍
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {teams.map((team, idx) => (
                <div key={team.id} className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="mb-1 block text-sm font-medium text-zinc-700">
                      {team.id}隊
                    </label>
                    <Input
                      type="text"
                      value={team.name}
                      onChange={(e) => handleTeamNameChange(idx, e.target.value)}
                      placeholder={`${team.id}隊`}
                    />
                  </div>
                  {teams.length > 1 && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleRemoveTeam(idx)}
                      className="mb-0.5"
                    >
                      刪除
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 text-sm text-zinc-500">
              目前共有 {teams.length} 隊
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-lg">
            <h2 className="mb-4 text-2xl font-black tracking-tight">比賽設定</h2>
            <div className="mb-4">
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={allowNegative}
                  onChange={(e) => setAllowNegativeState(e.target.checked)}
                />
                <span className="text-sm font-medium text-zinc-700">
                  允許負分（關閉後分數最低為 0）
                </span>
              </label>
            </div>
            <div className="flex flex-col gap-3">
              <Button variant="primary" onClick={handleSave}>
                儲存設定
              </Button>
              <Button variant="secondary" onClick={handleResetGame}>
                重置比賽（清空分數與紀錄）
              </Button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

