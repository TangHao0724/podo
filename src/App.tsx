import { useState } from 'react';
import './App.css'
import {BottomNav} from './components/layout/BottomNav'
import type {Page} from './type' ; 
import { TimerPage } from './pages/TimerPage'; //
import { ProjectPage } from './pages/ProjectPage';
import { SchedulePage } from './pages/SchedulePage';

function App() {
  const  [currentPage , setCurrentPage] = useState<Page>('project');

  return (
    <div className="flex flex-col h-screen ">
      <main className="flex-1 overflow-y-auto">
          {currentPage === 'project' && <ProjectPage />}
          {currentPage === 'schedule' && <SchedulePage />}
          {currentPage === 'timer' && <TimerPage />}
      </main>

      <BottomNav current = {currentPage} onChange={setCurrentPage} canStart={true} />
    </div >
  )
}

export default App
