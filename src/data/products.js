import cloudinaryImages from './cloudinary-images.json'
// Editable catalogue. No prices/MOQ supplied, so every product is quote-based.
// Replace `img` (put files in public/products/) and each spec with verified data.
export const cats=[
{id:'kraft',name:'Custom Kraft Paper Bags',blurb:'Kraft paper bags made to your size, handle and print requirements.'},
{id:'shopping',name:'Shopping Bags',blurb:'Carry bags for retail counters, boutiques and gifting.'},
{id:'food',name:'Food Packaging',blurb:'Paper bags, boxes and wraps for takeaway and food service.'}]
// Catalogue from the business's own product listing. `price` is indicative (per `unit`); edit freely.
// Add more photos per product with `imgs:['/products/a.webp','/products/b.webp']`.
const mk=(id,name,cat,price,unit,desc,specs)=>({id,name,cat,price,unit,desc,img:cloudinaryImages[`${id}.webp`]||`/products/${id}.webp`,specs})
export const products=[
mk('brown-kraft-carry-bag-12x10x4','12 x 10 x 4 Inch Brown Kraft Paper Carry Bag','shopping',4.25,'Piece','Brown kraft paper carry bag with handles, in a 12 x 10 x 4 inch size.',{'Material type':'Kraft Paper','Paper GSM':'120 GSM','Size':'12 x 10 x 4 inch','Height':'12 in (305 mm)','Length':'10 in (254 mm)'}),
mk('8x6x3-printed-carry-bags','8 x 6 x 3 Inch Printed Carry Bags','shopping',8.25,'Piece','Printed art paper carry bag in an 8 x 6 x 3 inch size.',{'Paper type':'Art Paper','Bag size':'8x10 inch','Size (H x L x G)':'8 x 6 x 3 inch','Print type':'Offset Print','Printing':'Printed'}),
mk('wine-gift-bag','Printed Gold Color Wine Gift Bag','shopping',12,'Piece','Printed gold color gift bag for a single wine bottle, with rope handle.',{'Bottle capacity':'1 L','Bag style':'Single Bottle','Handle type':'Rope Handle','Closure type':'Open Top'}),
mk('white-kraft-paper-bag-10x8x4','10 x 8 x 4 Inch White Kraft Paper Bags','kraft',110,'Piece','Plain white kraft paper bag in a 10 x 8 x 4 inch size.',{'Paper material':'White Kraft','Printing':'Plain','Size (H x L x G)':'10 x 8 x 4 in','Paper thickness':'100 GSM'}),
mk('70-gsm-brown-kraft-paper-bag','70 GSM Brown Kraft Paper Bag','kraft',100,'Kg','Brown kraft paper bag, gusseted, without handle.',{'Paper GSM':'70 GSM','Bag capacity':'Upto 1 kg','Bag style':'Gusseted Bag','Paper type':'Kraft Paper','Handle type':'Without Handle'}),
mk('100-gsm-brown-paper-bag','100 GSM Brown Paper Bag','kraft',100,'Bag','Brown kraft paper bag, gusseted, without handle.',{'Paper GSM':'100 GSM','Bag capacity':'Upto 1 kg','Bag style':'Gusseted Bag','Paper type':'Kraft Paper','Handle type':'Without Handle'}),
mk('6x10-brown-kraft-grocery-bag','6 x 10 Inch Brown Kraft Paper Grocery Bag','food',85,'Kg','Brown kraft paper grocery bag, gusseted, in a 6 x 10 inch size.',{'Size':'6 x 10 inch','Bag capacity':'Upto 1 kg','Bag style':'Gusseted Bag','Burst factor':'18 BF'}),
mk('10x6x4-printed-kraft-grocery-bag','10 x 6 x 4 Inch 100 GSM Printed Kraft Paper Grocery Bag','food',130,'Kg','Printed kraft paper grocery bag, flat style, without handle.',{'Size':'10 x 6 x 4 inch','Paper GSM':'100 GSM','Bag capacity':'Upto 1 kg','Bag style':'Flat Bag','Paper type':'Kraft Paper','Handle type':'Without Handle'})]
export const faqs=[
['Can I get bags in a custom size?','Custom sizes are a core part of our work. Share your required dimensions in the quote form and we will confirm what is possible.'],
['What printing options are available?','You can request plain, one-side, two-side or custom printing. Artwork requirements are confirmed during quotation.'],
['What quantities can I order?','Tell us your approximate quantity in the quote form. Minimum quantities are confirmed in the quotation.'],
['Can I request a sample?','Mention it in your notes and we will confirm availability when we respond to your enquiry.'],
['Is your food packaging suitable for direct food contact?','Suitability depends on the product and material. Please state your food type in the quote form so it can be confirmed.'],
['How does the quotation process work?','Choose a product, select size, material and print, then submit a quote request. We respond with final details and pricing.']]
export const states=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry']
