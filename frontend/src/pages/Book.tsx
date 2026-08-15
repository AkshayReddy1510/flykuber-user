import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getPackages } from '../api/packages'
import { createBooking } from '../api/bookings'
import type { Package, PassengerPayload } from '../types'
import {
  allowsCharterChoice,
  computeWeightTotals,
  formatInr,
  getPackageDetails,
  isCharterPricingPackage,
  parseWeightKg,
  WEIGHT_ALLOWANCE_KG_PER_PERSON,
} from '../data/packageDetails'
import HeroBanner from '../components/HeroBanner'
import Button from '../components/Button'

type PassengerRow = PassengerPayload

const emptyPassenger = (): PassengerRow => ({
  full_name: '',
  last_name: '',
  gender: 'Male',
  age: '',
  contact_no: '',
  photo_id_type: 'Aadhar Card',
  aadhar_no: '',
  date_of_birth: '',
  address: '',
  weight: '',
})

const PHOTO_ID_OPTIONS = ['Passport', 'Aadhar Card', 'Driving License', 'Voter ID', 'PAN Card']

const inputClass =
  'w-full rounded-md border border-white/10 bg-bg px-3 py-2 text-sm text-white outline-none placeholder:text-muted/60 focus:border-gold'
const labelClass = 'mb-1 block text-xs text-muted'
const requiredMark = <span className="text-red-400">*</span>

function splitLeadName(name: string): { full_name: string; last_name: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { full_name: '', last_name: '' }
  if (parts.length === 1) return { full_name: parts[0], last_name: parts[0] }
  return { full_name: parts[0], last_name: parts.slice(1).join(' ') }
}

function leadToPassenger(
  lead: {
    name: string
    gender: string
    mobileNo: string
    photoIdType: string
    photoIdNumber: string
    address: string
  },
  existing: PassengerRow,
): PassengerRow {
  const { full_name, last_name } = splitLeadName(lead.name)
  return {
    ...existing,
    full_name,
    last_name,
    gender: lead.gender,
    contact_no: lead.mobileNo,
    photo_id_type: lead.photoIdType,
    aadhar_no: lead.photoIdNumber,
    address: lead.address,
  }
}

export default function Book() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const packageParam = searchParams.get('package')

  const [selected, setSelected] = useState<Package | null>(null)
  const [loadingPackage, setLoadingPackage] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [tourStartDate, setTourStartDate] = useState('')
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)
  const [infants, setInfants] = useState(0)
  const [fullCharter, setFullCharter] = useState(false)

  const [leadTravelerName, setLeadTravelerName] = useState('')
  const [photoIdType, setPhotoIdType] = useState(PHOTO_ID_OPTIONS[0])
  const [photoIdNumber, setPhotoIdNumber] = useState('')
  const [mobileNo, setMobileNo] = useState('')
  const [gender, setGender] = useState('Male')
  const [nationality, setNationality] = useState('')
  const [emergencyNo, setEmergencyNo] = useState('')
  const [addressCorrespondence, setAddressCorrespondence] = useState('')
  const [additionalRequirement, setAdditionalRequirement] = useState('')
  const [passengerRows, setPassengerRows] = useState<PassengerRow[]>([emptyPassenger()])

  useEffect(() => {
    const packageId = Number(packageParam)
    if (!packageId) {
      navigate('/packages', { replace: true })
      return
    }
    void getPackages()
      .then((list) => {
        const match = list.find((pkg) => pkg.id === packageId)
        if (!match) {
          navigate('/packages', { replace: true })
          return
        }
        setSelected(match)
      })
      .catch(() => navigate('/packages', { replace: true }))
      .finally(() => setLoadingPackage(false))
  }, [packageParam, navigate])

  const totalGuests = adults + children + infants
  const isSolo = totalGuests === 1

  useEffect(() => {
    const target = Math.max(1, totalGuests)
    setPassengerRows((prev) => {
      if (prev.length === target) return prev
      if (prev.length < target) {
        return [...prev, ...Array.from({ length: target - prev.length }, emptyPassenger)]
      }
      return prev.slice(0, target)
    })
  }, [totalGuests])

  useEffect(() => {
    setPassengerRows((prev) => {
      if (prev.length === 0) return prev
      const nextFirst = leadToPassenger(
        {
          name: leadTravelerName,
          gender,
          mobileNo,
          photoIdType,
          photoIdNumber,
          address: addressCorrespondence,
        },
        prev[0],
      )
      const same =
        nextFirst.full_name === prev[0].full_name &&
        nextFirst.last_name === prev[0].last_name &&
        nextFirst.gender === prev[0].gender &&
        nextFirst.contact_no === prev[0].contact_no &&
        nextFirst.photo_id_type === prev[0].photo_id_type &&
        nextFirst.aadhar_no === prev[0].aadhar_no &&
        nextFirst.address === prev[0].address
      if (same) return prev
      return [nextFirst, ...prev.slice(1)]
    })
  }, [leadTravelerName, gender, mobileNo, photoIdType, photoIdNumber, addressCorrespondence])

  const updateCount = (kind: 'adults' | 'children' | 'infants', value: number) => {
    const next = Math.max(0, value)
    const nextAdults = kind === 'adults' ? next : adults
    const nextChildren = kind === 'children' ? next : children
    const nextInfants = kind === 'infants' ? next : infants
    if (nextAdults + nextChildren + nextInfants < 1) return
    if (kind === 'adults') setAdults(nextAdults)
    if (kind === 'children') setChildren(nextChildren)
    if (kind === 'infants') setInfants(nextInfants)
  }

  const updatePassenger = (index: number, field: keyof PassengerRow, value: string) => {
    setPassengerRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    )
  }

  const addMorePeople = () => setAdults((n) => n + 1)

  const removePerson = () => {
    if (totalGuests <= 1) return
    if (infants > 0) {
      setInfants((n) => n - 1)
      return
    }
    if (children > 0) {
      setChildren((n) => n - 1)
      return
    }
    setAdults((n) => Math.max(1, n - 1))
  }

  const resetForm = () => {
    setTourStartDate('')
    setAdults(1)
    setChildren(0)
    setInfants(0)
    setFullCharter(false)
    setLeadTravelerName('')
    setPhotoIdType(PHOTO_ID_OPTIONS[0])
    setPhotoIdNumber('')
    setMobileNo('')
    setGender('Male')
    setNationality('')
    setEmergencyNo('')
    setAddressCorrespondence('')
    setAdditionalRequirement('')
    setPassengerRows([emptyPassenger()])
    setError('')
  }

  const validate = (): string | null => {
    if (!tourStartDate) return 'Tour starting date is required.'
    if (!leadTravelerName.trim()) return 'Lead traveler name is required.'
    if (!photoIdNumber.trim()) return 'Photo ID number is required.'
    if (!mobileNo.trim()) return 'Mobile number is required.'
    if (!addressCorrespondence.trim()) return 'Address for correspondence is required.'
    if (isSolo) {
      const row = passengerRows[0]
      if (!row?.age.trim()) return 'Age is required.'
      if (!row?.date_of_birth.trim()) return 'Date of birth is required.'
      if (!row?.weight.trim()) return 'Weight is required.'
      return null
    }
    for (let i = 0; i < passengerRows.length; i += 1) {
      const row = passengerRows[i]
      if (!row.full_name.trim() || !row.last_name.trim()) {
        return `Passenger ${i + 1}: full name and last name are required.`
      }
      if (!row.age.trim() || !row.contact_no.trim() || !row.aadhar_no.trim() || !row.photo_id_type.trim()) {
        return `Passenger ${i + 1}: age, contact no, photo ID type, and photo ID number are required.`
      }
      if (!row.date_of_birth.trim() || !row.address.trim()) {
        return `Passenger ${i + 1}: date of birth and address are required.`
      }
      if (!row.weight.trim()) {
        return `Passenger ${i + 1}: weight is required.`
      }
    }
    return null
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!selected) return
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }
    setLoading(true)
    setError('')
    try {
      const charterChoice = allowsCharterChoice(selected)
      const booking = await createBooking({
        package_id: selected.id,
        tour_start_date: tourStartDate,
        adults,
        children,
        infants,
        lead_traveler_name: leadTravelerName.trim(),
        photo_id_type: photoIdType,
        photo_id_number: photoIdNumber.trim(),
        mobile_no: mobileNo.trim(),
        gender,
        nationality: nationality.trim(),
        emergency_no: emergencyNo.trim(),
        address_correspondence: addressCorrespondence.trim(),
        additional_requirement: additionalRequirement.trim(),
        full_charter: charterChoice ? fullCharter : false,
        passenger_details: passengerRows.map((row, index) => {
          const fromLead =
            index === 0
              ? leadToPassenger(
                  {
                    name: leadTravelerName,
                    gender,
                    mobileNo,
                    photoIdType,
                    photoIdNumber,
                    address: addressCorrespondence,
                  },
                  row,
                )
              : row
          return {
            ...fromLead,
            full_name: fromLead.full_name.trim(),
            last_name: fromLead.last_name.trim(),
            age: fromLead.age.trim(),
            contact_no: fromLead.contact_no.trim(),
            aadhar_no: fromLead.aadhar_no.trim(),
            photo_id_type: fromLead.photo_id_type,
            date_of_birth: fromLead.date_of_birth.trim(),
            address: fromLead.address.trim(),
            weight: fromLead.weight.trim(),
          }
        }),
      })
      navigate(`/book/confirmed/${booking.booking_id}`)
    } catch {
      setError('Failed to create booking. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loadingPackage || !selected) {
    return <div className="py-20 text-center text-muted">Loading booking form...</div>
  }

  const details = getPackageDetails(selected)
  const charterPricing = isCharterPricingPackage(selected)
  const charterChoice = allowsCharterChoice(selected)
  const listPrice = details?.listPrice
  const charterPrice = details?.charterPrice ?? 0
  const baseAmount = charterPricing || (charterChoice && fullCharter)
    ? (charterChoice && fullCharter ? charterPrice : selected.price)
    : selected.price * totalGuests
  const weightTotals = computeWeightTotals(
    passengerRows.map((row) => row.weight),
    totalGuests,
    selected.name,
  )
  const amount = baseAmount + weightTotals.excessFee
  const soloRow = passengerRows[0]
  const soloKg = parseWeightKg(soloRow?.weight ?? '')
  const soloExcess =
    soloKg > WEIGHT_ALLOWANCE_KG_PER_PERSON ? soloKg - WEIGHT_ALLOWANCE_KG_PER_PERSON : 0

  return (
    <div>
      <HeroBanner
        label="Book"
        title="Complete Booking Form"
        subtitle={`Package: ${selected.name}`}
      />
      <section className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="rounded-xl border border-white/10 bg-card p-6 sm:p-8">
            <h2 className="text-center font-serif text-2xl text-gold sm:text-3xl">
              Kindly Complete Booking Form As Per Your Tour.
            </h2>

            <div className="mt-6 rounded-lg border border-gold/20 bg-bg/60 p-4">
              <p className="text-sm font-semibold text-orange-300">Please Note:</p>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-emerald-300/90">
                <li>
                  Please ensure the names of all guests are as per valid government ID proofs, as they
                  will be used for booking all services. Like air tickets, helicopter tickets, and
                  others (if included in the tour), and tickets will be issued as per the names updated
                  in the Booking Form. Any changes later will attract additional charges, which will be
                  paid by the guest only.
                </li>
                <li>
                  Ensure correct contact details, as they will be used for all further communication.
                </li>
                <li>
                  Body weight allowance is {WEIGHT_ALLOWANCE_KG_PER_PERSON} kg per person, pooled across
                  the group (e.g. 4 guests = {4 * WEIGHT_ALLOWANCE_KG_PER_PERSON} kg total). Total excess
                  weight = total group weight minus allowed weight. Excess weight charges: Char Dham
                  packages ₹2,500 per kg; Do Dham and Ek Dham packages ₹1,500 per kg.
                </li>
                <li>
                  A 25% advance is payable to confirm the booking. The remaining 75% must be paid at
                  least 15 days before departure.
                </li>
              </ul>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="min-w-0">
                <label className={labelClass}>Tour Starting Date {requiredMark}</label>
                <input
                  type="date"
                  required
                  value={tourStartDate}
                  onChange={(e) => setTourStartDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Adult {requiredMark}</label>
                <input
                  type="number"
                  min={0}
                  value={adults}
                  onChange={(e) => updateCount('adults', Number(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Child {requiredMark}</label>
                <input
                  type="number"
                  min={0}
                  value={children}
                  onChange={(e) => updateCount('children', Number(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Infant</label>
                <input
                  type="number"
                  min={0}
                  value={infants}
                  onChange={(e) => updateCount('infants', Number(e.target.value))}
                  className={inputClass}
                />
              </div>
            </div>

            {charterChoice && (
              <div className="mt-6 rounded-lg border border-gold/30 bg-bg/60 p-4">
                <p className={labelClass}>Pricing {requiredMark}</p>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <label className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-3 ${!fullCharter ? 'border-gold bg-gold/10' : 'border-white/10'}`}>
                    <input
                      type="radio"
                      name="pricingMode"
                      checked={!fullCharter}
                      onChange={() => setFullCharter(false)}
                      className="mt-1"
                    />
                    <span>
                      <span className="block text-sm text-white">Per person</span>
                      <span className="mt-1 block text-sm text-gold">
                        {listPrice != null && listPrice > selected.price && (
                          <span className="mr-2 text-muted line-through">{formatInr(listPrice)}</span>
                        )}
                        {formatInr(selected.price)}
                      </span>
                    </span>
                  </label>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-3 ${fullCharter ? 'border-gold bg-gold/10' : 'border-white/10'}`}>
                    <input
                      type="radio"
                      name="pricingMode"
                      checked={fullCharter}
                      onChange={() => setFullCharter(true)}
                      className="mt-1"
                    />
                    <span>
                      <span className="block text-sm text-white">Full charter</span>
                      <span className="mt-1 block text-sm text-gold">
                        {formatInr(charterPrice)}
                        <span className="ml-2 font-sans text-xs text-muted">(up to 6 seats)</span>
                      </span>
                    </span>
                  </label>
                </div>
              </div>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <label className={labelClass}>Lead Traveler Name {requiredMark}</label>
                <input
                  required
                  value={leadTravelerName}
                  onChange={(e) => setLeadTravelerName(e.target.value)}
                  placeholder="Traveler Name"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Photo Id Type {requiredMark}</label>
                <select
                  value={photoIdType}
                  onChange={(e) => setPhotoIdType(e.target.value)}
                  className={inputClass}
                >
                  {PHOTO_ID_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Photo Id Number {requiredMark}</label>
                <input
                  required
                  value={photoIdNumber}
                  onChange={(e) => setPhotoIdNumber(e.target.value)}
                  placeholder="Id's Number"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Mobile No {requiredMark}</label>
                <input
                  required
                  value={mobileNo}
                  onChange={(e) => setMobileNo(e.target.value)}
                  placeholder="Ex- 91-xxxxxxxxxx"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)} className={inputClass}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Nationality</label>
                <input
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  placeholder="Nationality"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Emergency No</label>
                <input
                  value={emergencyNo}
                  onChange={(e) => setEmergencyNo(e.target.value)}
                  placeholder="Ex- 91-xxxxxxxxxx"
                  className={inputClass}
                />
              </div>
            </div>

            {isSolo && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={labelClass}>Age {requiredMark}</label>
                  <input
                    required
                    value={soloRow?.age ?? ''}
                    onChange={(e) => updatePassenger(0, 'age', e.target.value)}
                    placeholder="Age"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Date of Birth {requiredMark}</label>
                  <input
                    type="date"
                    required
                    value={soloRow?.date_of_birth ?? ''}
                    onChange={(e) => updatePassenger(0, 'date_of_birth', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Weight (kg) {requiredMark}</label>
                  <input
                    required
                    value={soloRow?.weight ?? ''}
                    onChange={(e) => updatePassenger(0, 'weight', e.target.value)}
                    placeholder="Weight (kg)"
                    className={inputClass}
                  />
                </div>
                <div className="flex items-end pb-2 text-sm text-orange-300">
                  Excess: {soloExcess > 0 ? `${soloExcess} kg` : '—'}
                </div>
              </div>
            )}

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Address for Correspondence {requiredMark}</label>
                <textarea
                  rows={4}
                  required
                  value={addressCorrespondence}
                  onChange={(e) => setAddressCorrespondence(e.target.value)}
                  placeholder="Address for Correspondence"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Additional Requirement</label>
                <textarea
                  rows={4}
                  value={additionalRequirement}
                  onChange={(e) => setAdditionalRequirement(e.target.value)}
                  placeholder="Additional Requirement"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-card p-6 sm:p-8">
            <p className="text-sm text-sky-300">
              It is only applicable to those whose packages include flights, helicopters, trains, etc.
            </p>
            <p className="mt-2 text-sm text-muted">
              Note :- The passenger&apos;s name must match the name on the passport or valid government ID
            </p>

            {isSolo ? (
              <p className="mt-4 rounded-lg border border-white/10 bg-bg/60 p-4 text-sm text-muted">
                Booking for one person — your lead traveler details are used as the passenger list.
                Add age, date of birth, and weight above. Use Add More People if others are travelling.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-[1400px] w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-sky-800 text-left text-white">
                      <th className="px-2 py-2">SN</th>
                      <th className="px-2 py-2">Full Name</th>
                      <th className="px-2 py-2">Last Name</th>
                      <th className="px-2 py-2">M/F</th>
                      <th className="px-2 py-2">Age</th>
                      <th className="px-2 py-2">Contact No</th>
                      <th className="px-2 py-2">Photo ID Type</th>
                      <th className="px-2 py-2">Photo ID Number</th>
                      <th className="px-2 py-2">Date of Birth</th>
                      <th className="px-2 py-2">Address</th>
                      <th className="px-2 py-2">Weight</th>
                      <th className="px-2 py-2">Excess Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passengerRows.map((row, index) => {
                      const kg = parseWeightKg(row.weight)
                      const rowExcess =
                        kg > WEIGHT_ALLOWANCE_KG_PER_PERSON
                          ? kg - WEIGHT_ALLOWANCE_KG_PER_PERSON
                          : 0
                      const locked = index === 0
                      return (
                        <tr key={index} className="border-b border-white/10">
                          <td className="px-2 py-2 text-muted">{index + 1}</td>
                          <td className="px-1 py-2">
                            <input
                              value={row.full_name}
                              readOnly={locked}
                              onChange={(e) => updatePassenger(index, 'full_name', e.target.value)}
                              placeholder="First Name"
                              className={inputClass}
                            />
                          </td>
                          <td className="px-1 py-2">
                            <input
                              value={row.last_name}
                              readOnly={locked}
                              onChange={(e) => updatePassenger(index, 'last_name', e.target.value)}
                              placeholder="Last Name"
                              className={inputClass}
                            />
                          </td>
                          <td className="px-1 py-2">
                            <select
                              value={row.gender}
                              disabled={locked}
                              onChange={(e) => updatePassenger(index, 'gender', e.target.value)}
                              className={inputClass}
                            >
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                            </select>
                          </td>
                          <td className="px-1 py-2">
                            <input
                              value={row.age}
                              onChange={(e) => updatePassenger(index, 'age', e.target.value)}
                              placeholder="Age"
                              className={inputClass}
                            />
                          </td>
                          <td className="px-1 py-2">
                            <input
                              value={row.contact_no}
                              readOnly={locked}
                              onChange={(e) => updatePassenger(index, 'contact_no', e.target.value)}
                              placeholder="Contact No"
                              className={inputClass}
                            />
                          </td>
                          <td className="px-1 py-2">
                            <select
                              value={row.photo_id_type}
                              disabled={locked}
                              onChange={(e) => updatePassenger(index, 'photo_id_type', e.target.value)}
                              className={inputClass}
                            >
                              {PHOTO_ID_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-1 py-2">
                            <input
                              value={row.aadhar_no}
                              readOnly={locked}
                              onChange={(e) => updatePassenger(index, 'aadhar_no', e.target.value)}
                              placeholder="Photo ID number"
                              className={inputClass}
                            />
                          </td>
                          <td className="min-w-0 px-1 py-2">
                            <input
                              type="date"
                              required
                              value={row.date_of_birth}
                              onChange={(e) => updatePassenger(index, 'date_of_birth', e.target.value)}
                              className={inputClass}
                            />
                          </td>
                          <td className="px-1 py-2">
                            <input
                              value={row.address}
                              readOnly={locked}
                              onChange={(e) => updatePassenger(index, 'address', e.target.value)}
                              placeholder="Address"
                              className={inputClass}
                            />
                          </td>
                          <td className="px-1 py-2">
                            <input
                              required
                              value={row.weight}
                              onChange={(e) => updatePassenger(index, 'weight', e.target.value)}
                              placeholder="Weight (kg)"
                              className={inputClass}
                            />
                          </td>
                          <td className="px-2 py-2 text-sm text-orange-300">
                            {rowExcess > 0 ? `${rowExcess} kg` : '—'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={addMorePeople}
                className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
              >
                Add More People
              </button>
              <button
                type="button"
                onClick={removePerson}
                disabled={totalGuests <= 1}
                className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-40"
              >
                Remove
              </button>
            </div>

            <div className="mt-4 grid gap-2 rounded-lg border border-white/10 bg-bg/60 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <p>
                <span className="text-muted">Total weight:</span>{' '}
                <span className="text-white">{weightTotals.totalKg} kg</span>
              </p>
              <p>
                <span className="text-muted">Allowed weight:</span>{' '}
                <span className="text-white">{weightTotals.allowedKg} kg</span>
              </p>
              <p>
                <span className="text-muted">Total excess weight:</span>{' '}
                <span className="text-orange-300">{weightTotals.excessKg} kg</span>
              </p>
              <p>
                <span className="text-muted">Excess weight charge:</span>{' '}
                <span className="text-gold">
                  ₹{weightTotals.excessFee.toLocaleString('en-IN')}
                </span>
                <span className="ml-1 text-xs text-muted">
                  (₹{weightTotals.ratePerKg.toLocaleString('en-IN')}/kg)
                </span>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-card p-6 sm:p-8">
            <p className="text-sm text-muted">
              By proceeding, I agree to{' '}
              <span className="text-gold">Pilgrimage Tour Terms of Service</span> and{' '}
              <span className="text-gold">Cancellation Policies</span>.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              <p>
                <span className="text-muted">Guests:</span> {totalGuests}
              </p>
              {weightTotals.excessFee > 0 && (
                <p>
                  <span className="text-muted">Excess weight:</span>{' '}
                  <span className="text-orange-300">
                    {weightTotals.excessKg} kg · ₹{weightTotals.excessFee.toLocaleString('en-IN')}
                  </span>
                </p>
              )}
              <p>
                <span className="text-muted">Estimated total:</span>{' '}
                <span className="text-gold">₹{amount.toLocaleString('en-IN')}</span>
                {(charterPricing || (charterChoice && fullCharter)) && (
                  <span className="ml-2 text-xs text-muted">(full charter)</span>
                )}
                {charterChoice && !fullCharter && (
                  <span className="ml-2 text-xs text-muted">(per person)</span>
                )}
              </p>
            </div>

            {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-md border border-white/20 bg-white/10 px-5 py-2.5 text-sm text-white hover:bg-white/15"
              >
                Form Reset
              </button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Now'}
              </Button>
            </div>
          </div>
        </form>
      </section>
    </div>
  )
}
