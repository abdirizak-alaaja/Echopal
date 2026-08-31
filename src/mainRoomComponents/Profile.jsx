import React from 'react'
import { useAuthContext } from '../Context/Context'
import 'boxicons'
import { useRoomContext } from './RoomContext/RoomContextProvider'
import { KickUserFromRoom, SetUserRole } from '../database'
function Profile() {
    const {user} = useAuthContext()
    const {setProfile , PopProfile , isOwner} = useRoomContext()
    const roomId = localStorage.getItem('RoomID')
    const isSelf = PopProfile && PopProfile.uid === user.uid
    const canModerate = isOwner && PopProfile && !isSelf

    const handleKick = ()=>{
        if (!confirm(`Remove ${PopProfile.name || 'this user'} from the room? They will need approval to rejoin.`)) return
        KickUserFromRoom(roomId, PopProfile.uid, PopProfile)
        setProfile(false)
    }

    const handlePromote = ()=> SetUserRole(roomId, PopProfile.uid, 'mod')
    const handleDemote = ()=> SetUserRole(roomId, PopProfile.uid, 'user')

  return (
    <div className='absolute bottom-0 bg-mainBg w-full left-0  h-fit rounded-t-[1rem] p-6 items-center justify-center flex flex-col'>
        <div className="header w-full justify-end flex items-center">

                <div onClick={()=>setProfile(false)}
                 className='cursor-pointer bg-[#353535] p-3 w-[40px] h-[40px] flex items-center justify-center rounded'>
                <box-icon name='x' color={'white'} size={'30px'}></box-icon>        
                </div>

        </div>



            <div className=" flex flex-col gap-3 items-center justify-center">


                    

                    <div className="img  rounded-[1rem] overflow-hidden relative">

                        {
                            PopProfile && (PopProfile.role === 'super' || PopProfile.role === 'mod') &&
                            <div className="badge-indicator absolute bg-mainBg rounded-[1rem] ">
                                    {PopProfile.role === 'super' ? '👑' : '🛡️'}
                            </div>
                        }

                                <img className='w-[100px] border border-red-500 rounded-[30%]' src={PopProfile && PopProfile.photo}  />
                    </div>



                    <h2
                    className='text-gray-400'
                    >
                        {
                            PopProfile && PopProfile.name
                        }
                    </h2>
                    

                    <h2
                    className='text-gray-400'
                    >
                        {
                            `UID : ${PopProfile && PopProfile.uid}`
                        }
                    </h2>
                    <h2
                    className='flex items-center justify-center font-bold'
                    >
                    <box-icon type='logo' name='mongodb' color={'red'}></box-icon>
                        {PopProfile.city && ` ${PopProfile.city} , ${PopProfile.country } `}
                    </h2>


                    {/* mod Controls - owner (👑 super) only */}
                    {
                        canModerate && <div className="controls  flex flex-col items-center justify-center text-center gap-3">

                        <button
                        onClick={()=> handleKick()}
                        className="kick bg-red-500 p-2 rounded flex items-center justify-center gap-2">
                            <box-icon name='exit' color={'white'}></box-icon>
                            Remove from the room

                        </button>


                        {
                            PopProfile.role !== 'super' && <div className="badge flex flex-col gap-2 mt-4">
                                <p
                                className=' flex items-center justify-center'
                                >
                                <box-icon name='info-square' color={'white'} ></box-icon>
                                    Give a badge only whom you trust
                                </p>
                                {
                                    PopProfile.role === 'mod' ? (
                                        <button
                                        onClick={()=> handleDemote()}
                                        className='border border-red-500 p-3 rounded'
                                        >
                                            Remove a badge 🛡️
                                        </button>
                                    ) : (
                                        <button
                                        onClick={()=> handlePromote()}
                                        className='border border-green-500 p-3 rounded'
                                        >
                                            Give a badge now 🛡️
                                        </button>
                                    )
                                }
                            </div>
                        }

                    </div>
                    }

            </div>

    </div>
  )
}

export default Profile
