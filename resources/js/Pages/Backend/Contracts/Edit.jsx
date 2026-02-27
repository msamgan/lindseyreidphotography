import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout"
import { Head, useForm } from "@inertiajs/react"
import { useState, useEffect } from "react"
import Modal from "@/Components/Modal"
import axios from "axios"

export default function Edit({ auth, contract }) {
    const [showVariableModal, setShowVariableModal] = useState(false)
    const [packages, setPackages] = useState([])
    const { data, setData, post, processing, errors } = useForm({
        title: contract.title,
        content: contract.content || "",
        data: contract.data || {}
    })

    const [variables, setVariables] = useState([])
    const [openPicker, setOpenPicker] = useState(null)

    const Calendar = ({ variable, currentValue, onChange, onClose }) => {
        const [viewDate, setViewDate] = useState(currentValue ? new Date(currentValue + 'T00:00:00') : new Date())
        const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate()
        const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay()

        const year = viewDate.getFullYear()
        const month = viewDate.getMonth()
        const days = []

        for (let i = 0; i < firstDayOfMonth(year, month); i++) {
            days.push(null)
        }
        for (let i = 1; i <= daysInMonth(year, month); i++) {
            days.push(i)
        }

        const isSelected = (day) => {
            if (!day || !currentValue) return false
            const d = new Date(currentValue + 'T00:00:00')
            return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day
        }

        const handleDayClick = (day) => {
            if (!day) return
            const selectedDate = new Date(year, month, day)
            const offset = selectedDate.getTimezoneOffset()
            const adjustedDate = new Date(selectedDate.getTime() - (offset * 60 * 1000))
            onChange(adjustedDate.toISOString().split('T')[0])
            onClose()
        }

        return (
            <div className="absolute z-[100] mt-1 bg-white border border-gray-200 shadow-xl rounded-lg p-4 w-64 right-0 sm:left-0">
                <div className="flex justify-between items-center mb-4">
                    <button type="button" onClick={() => setViewDate(new Date(year, month - 1))} className="p-1 hover:bg-gray-100 rounded">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <div className="font-bold text-gray-800">
                        {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(viewDate)}
                    </div>
                    <button type="button" onClick={() => setViewDate(new Date(year, month + 1))} className="p-1 hover:bg-gray-100 rounded">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                        <div key={d} className="text-[10px] font-bold text-gray-400 uppercase">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center">
                    {days.map((day, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => handleDayClick(day)}
                            disabled={!day}
                            className={`h-8 w-8 flex items-center justify-center text-xs rounded-full transition-colors ${
                                !day ? 'cursor-default' :
                                isSelected(day) ? 'bg-indigo-600 text-white font-bold' :
                                'hover:bg-indigo-50 text-gray-700'
                            }`}
                        >
                            {day}
                        </button>
                    ))}
                </div>
                <div className="mt-4 pt-2 border-t flex justify-between">
                    <button type="button" onClick={() => { onChange(""); onClose(); }} className="text-[10px] text-red-600 hover:underline">Clear</button>
                    <button type="button" onClick={onClose} className="text-[10px] text-gray-500 hover:underline">Close</button>
                </div>
            </div>
        )
    }

    const TimePicker = ({ variable, currentValue, onChange, onClose }) => {
        const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'))
        const minutes = ['00', '15', '30', '45']
        const currentHour = currentValue ? currentValue.split(':')[0] : '12'
        const currentMinute = currentValue ? currentValue.split(':')[1] : '00'

        return (
            <div className="absolute z-[100] mt-1 bg-white border border-gray-200 shadow-xl rounded-lg p-4 w-48 right-0 sm:left-0">
                <div className="flex space-x-2 h-48 overflow-hidden">
                    <div className="flex-1 overflow-y-auto no-scrollbar border-r pr-1">
                        {hours.map(h => (
                            <button
                                key={h}
                                type="button"
                                onClick={() => onChange(`${h}:${currentMinute}`)}
                                className={`block w-full text-center py-1 rounded mb-1 text-xs transition-colors ${h === currentHour ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-indigo-50 text-gray-700'}`}
                            >
                                {h}
                            </button>
                        ))}
                    </div>
                    <div className="flex-1 overflow-y-auto no-scrollbar pr-1">
                        {minutes.map(m => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => { onChange(`${currentHour}:${m}`); onClose(); }}
                                className={`block w-full text-center py-1 rounded mb-1 text-xs transition-colors ${m === currentMinute ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-indigo-50 text-gray-700'}`}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mt-4 pt-2 border-t flex justify-end">
                    <button type="button" onClick={onClose} className="text-[10px] text-gray-500 hover:underline">Close</button>
                </div>
            </div>
        )
    }

    useEffect(() => {
        const regex = /\[([A-Z0-9_]+)\]/g
        const found = []
        let match
        while ((match = regex.exec(contract.content)) !== null) {
            if (!found.includes(match[1])) {
                found.push(match[1])
            }
        }
        setVariables(found)

        // Initialize data if not present
        const newData = { ...data.data }
        found.forEach(v => {
            if (newData[v] === undefined) {
                newData[v] = ""
            }
        })
        setData("data", newData)
    }, [contract.content])

    useEffect(() => {
        axios.get(route("admin.pricing.packages")).then((response) => {
            setPackages(response.data)
        })
    }, [])

    const handleVariableChange = (variable, value) => {
        setData("data", {
            ...data.data,
            [variable]: value
        })
    }

    const handlePackageSelect = (e) => {
        const packageId = parseInt(e.target.value)
        if (!packageId) return

        const selectedPackage = packages.find((p) => p.id === packageId)
        if (!selectedPackage) return

        const serviceDetails = selectedPackage.package_services
            .map((s) => s.details)

        const totalFee = selectedPackage.price
        const depositAmount = (totalFee * 0.2).toFixed(2) // Default 20% deposit
        const balanceAmount = (totalFee - depositAmount).toFixed(2)

        setData("data", {
            ...data.data,
            SERVICE_DETAILS: serviceDetails,
            TOTAL_FEE: totalFee,
            DEPOSIT_AMOUNT: depositAmount,
            BALANCE_AMOUNT: balanceAmount
        })
    }

    const applyVariables = () => {
        let newContent = contract.content
        Object.keys(data.data).forEach((key) => {
            const regex = new RegExp(`\\[${key}\\]`, "g")
            let value = data.data[key]
            if (key === "SERVICE_DETAILS" && Array.isArray(value)) {
                value = value.map(v => `- ${v}`).join("\n")
            }
            newContent = newContent.replace(regex, value)
        })
        setData("content", newContent)
        setShowVariableModal(false)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        post(route("admin.contracts.update", contract.id))
    }

    const variableGroups = [
        {
            title: "Agreement",
            items: ["DATE"]
        },
        {
            title: "Photographer Info",
            items: [
                "PHOTOGRAPHER_NAME",
                "PHOTOGRAPHER_ADDRESS",
                "PHOTOGRAPHER_PHONE",
                "PHOTOGRAPHER_EMAIL"
            ]
        },
        {
            title: "Client Info",
            items: ["CLIENT_NAME", "CLIENT_ADDRESS", "CLIENT_PHONE", "CLIENT_EMAIL"]
        },
        {
            title: "Event Details",
            items: ["EVENT_DATE", "START_TIME", "END_TIME", "EVENT_LOCATION"]
        },
        {
            title: "Service Details",
            items: ["SERVICE_DETAILS"]
        },
        {
            title: "Payment Details",
            items: ["TOTAL_FEE", "DEPOSIT_AMOUNT", "BALANCE_AMOUNT", "DUE_DATE"]
        }
    ]

    const groupedVariables = variableGroups
        .map((group) => ({
            ...group,
            items: group.items.filter((item) => variables.includes(item))
        }))
        .filter((group) => group.items.length > 0)

    // Add any variables that didn't fit into a group
    const groupedItemsList = variableGroups.flatMap((g) => g.items)
    const otherVariables = variables.filter((v) => !groupedItemsList.includes(v))
    if (otherVariables.length > 0) {
        groupedVariables.push({
            title: "Other Details",
            items: otherVariables
        })
    }

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Edit Contract: {contract.title}
                </h2>
            }
            subMenu={
                <div className="flex space-x-2">
                    <button
                        onClick={() => setShowVariableModal(true)}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition duration-150 ease-in-out"
                    >
                        Fill Contract
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={processing}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition duration-150 ease-in-out"
                    >
                        {processing ? "Saving..." : "Save Contract"}
                    </button>
                </div>
            }
        >
            <Head title={`Edit Contract - ${contract.title}`} />

            <div className="py-12">
                <div className="container mx-auto">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Title</label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData("title", e.target.value)}
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                />
                                {errors.title && <div className="text-red-500 text-xs mt-1">{errors.title}</div>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Content</label>
                                <textarea
                                    value={data.content}
                                    onChange={(e) => setData("content", e.target.value)}
                                    rows={20}
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm font-mono"
                                />
                                {errors.content && <div className="text-red-500 text-xs mt-1">{errors.content}</div>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Modal show={showVariableModal} onClose={() => setShowVariableModal(false)} maxWidth="2xl">
                <div className="p-6">
                    <h3 className="text-xl font-semibold text-black mb-4 border-b pb-2">
                        Fill Contract
                    </h3>
                    <div className="space-y-6 max-h-[70vh] overflow-y-auto px-1">
                        {groupedVariables.map((group) => (
                            <div key={group.title} className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                                    {group.title}
                                </h4>
                                {group.title === "Service Details" && (
                                    <div className="mb-4">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase">
                                            Select Package
                                        </label>
                                        <select
                                            onChange={handlePackageSelect}
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                        >
                                            <option value="">-- Select a package --</option>
                                            {packages.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name} (${p.price})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                <div className={group.title === "Service Details" ? "space-y-4" : "grid grid-cols-2 gap-4"}>
                                    {group.items.map((variable) => (
                                        <div key={variable} className={variable === "SERVICE_DETAILS" ? "col-span-2" : ""}>
                                            <label className="block text-xs font-semibold text-gray-500 uppercase">
                                                {variable.replace(/_/g, " ").replace(/PHOTOGRAPHER|CLIENT|EVENT/g, "").trim()}
                                            </label>
                                            {variable === "SERVICE_DETAILS" ? (
                                                <div className="space-y-2">
                                                    {(Array.isArray(data.data[variable]) ? data.data[variable] : (data.data[variable] ? data.data[variable].split('\n').map(s => s.replace(/^- /, '')) : [""])).map((service, idx) => (
                                                        <div key={idx} className="flex items-center space-x-2">
                                                            <input
                                                                type="text"
                                                                value={service}
                                                                onChange={(e) => {
                                                                    const newList = Array.isArray(data.data[variable])
                                                                        ? [...data.data[variable]]
                                                                        : (data.data[variable] ? data.data[variable].split('\n').map(s => s.replace(/^- /, '')) : [""]);
                                                                    newList[idx] = e.target.value;
                                                                    handleVariableChange(variable, newList);
                                                                }}
                                                                className="block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                                placeholder="Service detail"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const newList = Array.isArray(data.data[variable])
                                                                        ? [...data.data[variable]]
                                                                        : (data.data[variable] ? data.data[variable].split('\n').map(s => s.replace(/^- /, '')) : [""]);
                                                                    newList.splice(idx, 1);
                                                                    handleVariableChange(variable, newList);
                                                                }}
                                                                className="text-red-600 hover:text-red-800"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    ))}
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const newList = Array.isArray(data.data[variable])
                                                                ? [...data.data[variable]]
                                                                : (data.data[variable] ? data.data[variable].split('\n').map(s => s.replace(/^- /, '')) : [""]);
                                                            newList.push("");
                                                            handleVariableChange(variable, newList);
                                                        }}
                                                        className="text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                                                        </svg>
                                                        Add Service Item
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col space-y-1">
                                                    {["DATE", "EVENT_DATE", "DUE_DATE"].includes(variable) ? (
                                                        <div className="relative">
                                                            <div
                                                                onClick={() => setOpenPicker(openPicker === variable ? null : variable)}
                                                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm bg-white cursor-pointer min-h-[38px] flex items-center justify-between"
                                                            >
                                                                <span className={data.data[variable] ? 'text-gray-900' : 'text-gray-400'}>
                                                                    {data.data[variable] ? new Date(data.data[variable] + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Select Date'}
                                                                </span>
                                                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                                </svg>
                                                            </div>
                                                            {openPicker === variable && (
                                                                <Calendar
                                                                    variable={variable}
                                                                    currentValue={data.data[variable]}
                                                                    onChange={(val) => handleVariableChange(variable, val)}
                                                                    onClose={() => setOpenPicker(null)}
                                                                />
                                                            )}
                                                        </div>
                                                    ) : ["START_TIME", "END_TIME"].includes(variable) ? (
                                                        <div className="relative">
                                                            <div
                                                                onClick={() => setOpenPicker(openPicker === variable ? null : variable)}
                                                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm bg-white cursor-pointer min-h-[38px] flex items-center justify-between"
                                                            >
                                                                <span className={data.data[variable] ? 'text-gray-900' : 'text-gray-400'}>
                                                                    {data.data[variable] || 'Select Time'}
                                                                </span>
                                                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                </svg>
                                                            </div>
                                                            {openPicker === variable && (
                                                                <TimePicker
                                                                    variable={variable}
                                                                    currentValue={data.data[variable]}
                                                                    onChange={(val) => handleVariableChange(variable, val)}
                                                                    onClose={() => setOpenPicker(null)}
                                                                />
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <input
                                                            type="text"
                                                            value={data.data[variable] || ""}
                                                            onChange={(e) => handleVariableChange(variable, e.target.value)}
                                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-white"
                                                        />
                                                    )}
                                                    {["DATE", "EVENT_DATE", "DUE_DATE"].includes(variable) && data.data[variable] && (
                                                        <span className="text-[10px] text-indigo-600 font-medium px-1">
                                                            {new Date(data.data[variable] + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long' })}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={() => setShowVariableModal(false)}
                            className="inline-flex justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={applyVariables}
                            className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none"
                        >
                            Apply to Content
                        </button>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    )
}
