import React from 'react'
import 'boxicons'
import { useRoomContext } from './RoomContext/RoomContextProvider'
import { ApproveJoinRequest, DenyJoinRequest } from '../database'

function Requests() {
    const { setRequestsOpen, pendingRequests } = useRoomContext()
    const roomId = localStorage.getItem('RoomID')

  return (
    <div className='absolute bottom-0 bg-mainBg w-full left-0 max-h-[70dvh] overflow-y-auto rounded-t-[1rem] p-6 flex flex-col gap-4'>
        <div className="header w-full justify-between flex items-center">

            <h2 className='font-medium text-xl flex items-center gap-2'>
                <span className='border-l-4 px-2 border-red-500'>Join Requests</span>
            </h2>

            <div onClick={()=>setRequestsOpen(false)}
             className='cursor-pointer bg-[#353535] p-3 w-[40px] h-[40px] flex items-center justify-center rounded'>
            <box-icon name='x' color={'white'} size={'25px'}></box-icon>
            </div>

        </div>

        {
            (!pendingRequests || pendingRequests.length === 0) &&
            <p className='text-[#777] text-center'>No pending requests right now.</p>
        }

        <div className='flex flex-col gap-3'>
        {
            pendingRequests && pendingRequests.map(req=>(
                <div key={req.uid} className='flex items-center justify-between gap-3 bg-[#252525] p-3 rounded-[0.5rem]'>

                    <div className='flex items-center gap-3 min-w-0'>
                        <img src={req.photo} className='w-[40px] h-[40px] rounded-full object-cover shrink-0' />
                        <span className='truncate'>{req.name}</span>
                    </div>

                    <div className='flex gap-2 shrink-0'>
                        <button
                        onClick={()=> ApproveJoinRequest(roomId, req.uid)}
                        className='bg-green-600 px-3 py-2 rounded text-sm flex items-center gap-1'>
                            <box-icon name='check' color={'white'} size={'16px'}></box-icon>
                            Approve
                        </button>
                        <button
                        onClick={()=> DenyJoinRequest(roomId, req.uid)}
                        className='bg-red-500 px-3 py-2 rounded text-sm flex items-center gap-1'>
                            <box-icon name='x' color={'white'} size={'16px'}></box-icon>
                            Deny
                        </button>
                    </div>

                </div>
            ))
        }
        </div>

    </div>
  )
}

export default Requests
