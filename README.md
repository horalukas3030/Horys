# Guangzhou Rental Offer Agent

A self-contained browser app for a foreign visitor who already has a China temporary driving licence and wants self-drive rental offers in Guangzhou.

Open `index.html` in a browser, or use the local server URL if one is running. The app:

- Collects exact rental parameters: pickup/return branch, dates, times, vehicle class, permit class, passengers, bags, route, plate preference, and insurance preference.
- Generates a ranked offer pack across major Guangzhou rental channels.
- Sorts by foreigner fit, estimated total price, deposit hold, plate simplicity, or provider name.
- Creates copy-ready quote requests for each provider and one combined request pack.
- Keeps final booking manual so live price, stock, deposit, insurance, plate, and temporary-permit acceptance are confirmed before payment.

Provider channels included:

- eHi / 1hai
- CAR Inc. / Shenzhou
- Hertz Guangzhou
- Avis Guangzhou Airport
- Trip.com / Ctrip car rental
- Qunar
- Fliggy / Feizhu
- Rentalcars.com Guangzhou
- Rentcars Guangzhou Baiyun Airport
- KAYAK Guangzhou Baiyun Airport

Planning notes:

- China temporary driving permits can enable self-drive rentals, but the pickup branch must still accept the permit and passport before releasing the car.
- For Guangzhou, non-local small passenger cars are restricted in controlled areas on workdays from 7:30-9:00 and 17:00-19:00 under the rule reported by the Guangzhou government on June 30, 2024.
- The app uses planning estimates only. Live prices and deposits vary by vehicle class, date, branch, insurance package, supplier, and payment method.

Sources checked:

- China Driving Guide rental overview: https://chinadrivingguide.com/rent-a-car-in-china/
- China Driving Guide driving overview: https://chinadrivingguide.com/complete-china-driving-guide/
- Guangzhou government plate-rule update: https://www.gz.gov.cn/zwfw/zxfw/jtfw/content/post_9733055.html
- Beijing government temporary-permit rule explainer: https://english.beijing.gov.cn/travellinginbeijing/transportation/202005/t20200515_1898694.html?v=jt
- eHi English site: https://en.1hai.cn/
- Hertz Guangzhou page: https://www.hertz.co.nz/p/car-rentals/china/guangzhou
- Avis Guangzhou Airport page: https://www.avis.ca/en/locations/cn/guangzhou/can
