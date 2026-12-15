# AI usage

## Tools
- Claude (claude.ai chat, model Claude Fable 5.2, with web search): understanding Pike Textiles and the task, planning the work, and discussing assumptions.

## Contents
1. Understanding the business, the job and the task
2. Planning and assumptions
3. Requirements (Task 1)
4. Rules and data design (Task 5)
5. Architecture (Task 2)
6. User interface design (Task 3)
7. Build and test (Task 4)
8. Documentation and packaging

Prompts are copied word for word and numbered in the order they were sent.

## 1. Understanding the business, the job and the task

**P1** (Claude chat)
> i receive this email today
>
> [The full text of Professor Caldwell's email of 11 December 2026 was pasted here.]

**P2** (Claude chat)
> do you think, he is expecting some questions regarding this assesment from my side before working on it?

**P3** (Claude chat)
> okay first i need to full understand about the business which is pike textiles, gather all necessary information about it also i want to know why they need KTP associate and for what purpose and what kind of person they are looking for and what they expect, the purpose is to understand the business and their need and expectation for me, i think, this will help me to prepare for the given assessment and the next interview. Any questions let me know?

**P4** (Claude chat)
> okay now i am gonna ask about some terms you used in this research to understand what you write clearly. First explain to me about this whole sentence, i dont completely get it
>
> Pike makes the physical sample books and swatches that interior brands use to sell fabric and wallpaper

**P5** (Claude chat)
> I partially understand it but lets break down it piece by piece
>
> The KTP exists to turn what its experienced staff know about designing, costing and making those products into software, and the associate is the person who builds it on site.

**P6** (Claude chat)
> explain the products, services, scale and how it works
>
> Products: fabric books, wallpaper books, window blind binders, hangers, showroom hanging lengths and cuttings.
>
> Services: warehousing, fabric storage, cut-length fulfilment and direct-to-consumer sample fulfilment on behalf of customers.
>
> Scale: a trade profile put capacity at 5,000 tailor-made pattern books a week
>
> How it works: the company says it runs on lean manufacturing principles and continuous improvement, and describes its products as handcrafted

**P7** (Claude chat)
> explain a little more about "how quoting works there"

**P8** (Claude chat)
> lets go to the task, what is it?

**P9** (Claude chat)
> i am back, lets work on the assessment, first i want to understand the given assessment properly piece by piece using their own wording

**P10** (Claude chat)
> specify the materials, this is also not clear how to specify and what materials?

**P11** (Claude chat)
> ofcourse, the customer will provide the fabric, pike dont make it as i understand their business from your reading

**P12** (Claude chat)
> perhaps the costs of the material means not the fabric price but the book layout material cost requested the customer.

**P13** (Claude chat)
> supplied by Pike switch means whether the fabric cost is beared by pike or not?

**P14** (Claude chat)
> does this mention in the pike terms that fabric is provided by the customer or not? Also in real case, the interior brands which are likely the customer if they dont provide the fabric then how they know that the fabric they want is what Pike will get it? Is it likely possible that customer dont provide the fabric?

**P15** (Claude chat)
> what does spoliage means here?
>
> The quantity must be enough to cover normal spoilage

**P16** (Claude chat)
> okay before going to the assessment, i wanted to understand about the company and their business, i think i get pretty good understanding but perhaps i still have some confusion so clear it. As, i understand, Pike makes swatch book and also provide services like storage and shipping facilities on behalf of customers like we discuss. Customers are interior brands who sell fabric used in items for decorating houses like curtains, sofas. Since customers want to see real fabric to check and feel it and brands cannot send full rolls of each fabric to the shops, they send swatch books. One question here, customers of these brands are shop keepers who actually sell furnitures or decorating items or brands itself sometimes do both fabric making and furniture making?

## 2. Planning and assumptions

**P17** (Claude chat)
> lets move to the assessment, how you think is the best way to start? I think, the assesment give clear steps, first create potential requirements, then sketching the architectural diagram then UIs for it and then developing and testing it.

**P18** (Claude chat)
> i have 20-22 hours, which are enough i think, i only focus on this one, no other work

**P19** (Claude chat)
> i will suggest to move the task 1 after 6, first clear the requirements to some clear extent, it might be possible that we do make some minor reqirement changes like change in tech stack due to a package is not suitable or to cover some edge cases but core requirements and architecture will not change.

**P20** (Claude chat)
> one question before moving to the step 1, how to maintain the prompt log?

**P21** (Claude chat)
> I dont have time to write what i did with the prompt, so make it optional perhaps i will add it for some prompts if needed. One more thing, categorize the prompts so it will make it easier for the reader to navigate to the task for which he want to see. I want to categorize it based on what the category we already have plus the first one which provides business and job understanding

**P22** (Claude chat)
> create the ai log file and include my chat for task 1, after that file will be updated once i add a prompt

**P23** (Claude chat)
> move everything till P16 to task 1, P17 onwards for task 2

**P24** (Claude chat)
> As discussed, first lets finalize the things which are not clearly defined and left opened to assume or decide by the myself. List them and lets work on it one by one

**P25** (Claude chat)
> okay lets assume that for each fabric user selection its type and a number of colours. Three sizes for swatch book which are small, medium and large, size of the book will of course effect the cost

**P26** (Claude chat)
> no, we will keep one size for each book, having different swatch sizes in each book will add more complexity for cost calculation. Lets keep it simple

**P27** (Claude chat)
> Lets go your suggestions but a little change
>
> Cover: Two types, standard  and custom print with each having fixed price, custom print costs more
> Edge finish: three types as you suggested applied to all swatches of a book, each will have different cost
> Swatch labels: it is required for each swatch and a fixed price for it will be included
> Notes: free text but does not affect the price as you suggest

**P28** (Claude chat)
> on your question of showing the line for notes in the quote, no need of it.
>
> I like your suggestion of creating a production steps flow. What do you mean by this line, i dont properly get it, i think you are referring to setup time for each step as i understand.
>
> Each step also has a one-off setup time for the job, such as setting up the cutting machine.
>
> Also, setup time will make big orders cheaper, i get the idea but explain me how it will do it

**P29** (Claude chat)
> understood now, no need to add additional production steps, these are enough and mark the point 7

**P30** (Claude chat)
> two drivers factors are fine, three bands are also okay but how you are proposing to calculate the complexity from a job, i dont get it

**P31** (Claude chat)
> agree, its better to keep the hardest fabric as factor and its a good way to calculate the complexity, lets follow it

**P32** (Claude chat)
> practically thinking, order size should also affect the cost alongside the deadline but i think this will go beyond the scope and add more complexity in such a short time. Lets keep two options, standard which is 15 calender days and below the standard, minimum days are 7 calender days.

**P33** (Claude chat)
> yeah lets move to the next point

**P34** (Claude chat)
> lets keep it simple, no need to include international delivery, pallets and delivery address factors, just carton size and this is the capacity of each carton: 16 small, 12 medium or 8 large

**P35** (Claude chat)
> i dont think requirement assume preparing quote for customer, lets quote it to designer only and thats it, no need to go further

**P36** (Claude chat)
> no need to show the customer name and the validity info as well, what i think is that designer adds the job requirement and gets the quote thats it

**P37** (Claude chat)
> Defining a book capacity is fine to consider but limiting the number of distinct swatches in a book is not a good factor in my opinion to add, someone can have a book of just one fabric or multiple fabrics, it does not matter. Lets add book capacity only, which is same for all book sizes.

**P38** (Claude chat)
> give me full markdown of assumptions included book capacity

## 3. Requirements (Task 1)
**P39** (Claude chat)
> lets move to the defining the proper requirements step by step now based on the finalized assumptions

**P40** (Claude chat)
> No need to set the priority or in prototype. The prototype must have whatever we defined in the requirements. Following are the categories i suggest, let me know anything missing. Separation of business and Ui logic and quality is required but i dont think it needs to properly define in the requirements.
>
> A. Entering the job -> What the designer can specifies
> B. Configuration rules -> What is and is not allowed
> C. Costing -> How the cost is calculated
> D. The quote -> What the designer gets back

**P41** (Claude chat)
> agree with Non-functional requirements, for Potential requirements beyond the prototype, i will focus on it if i had some extra time. I can work on it even after submission for interview so that will be done later. Lets move to each group and finalize them, lets start with group A

**P42** (Claude chat)
> A10 is fine but there is one edge case to consider, designer enters the required number of books, lets say its 10 but what these 10 books will have is not cleared, i am thinking about adding the number of books field after designer fills the details of for each swatch set like fabric type and other things then enter how many books they of this type, these will not be total books the job ask, for that we can ask seprate probably at the very start, We can ask either ask for total number of books need to create or total books with respective sizes.

**P43** (Claude chat)
> okay lets keep one design per job and ask for the number of sample books. Add the line in the assumptions

**P44** (Claude chat)
> one line per fabric is fine, user can adjust the number of color. I would like to not set the default size, cover and edge finish, designer must choose it to avoid making a mistake. Rest is fine

**P45** (Claude chat)
> Keep the fabric cost and book size does change the time cost, it only adds material cost, fabric needed and affect on the carton

**P46** (Claude chat)
> Exclude the shipping from price per book and keep the live update is fine but this requires proper inforamtion to the user if entry is invalid or missing and quote dont show the result

**P47** (Claude chat)
> For accessibility, lets keep it basic level. For quote live update, use the correct working, instead of one second of a change say it updates immediately after once any change is made. Rest is fine

**P48** (Claude chat)
> there is one minor issue i notice if rounding is done at the end, the final price can be mismatch with the sum of all the unrounded figure we calculated like for Materials, worker time and human time etc. I think, its better to round each figure once calculated and use it for next figure calculation.

## 4. Rules and data design (Task 5)
**P49** (Claude chat)
> lets move to rules and data designing

**P50** (Claude chat)
> Following are my choice:
>
> Data lives in the JSON files
> Engine runs on the server
> Treat Numbers and tables  as data and rules will go in the engine

**P51** (Claude chat)
> everything looks fine to me, one question there should be an id in each table which should distinguish the each table rows, the names should not be used, a integer or string id is needed.

**P52** (Claude chat)
> I calculated myself and the numbers are same but there is a one question though, the exact margin in your example was £409.935 and it was rounded off to £409.94. I dont know if the js library i will use like decimal.js will round the half penny to upper side or lower side, this needs to be keep in mind. All the data looks good to me as well

**P53** (Claude chat)
> lets move to the api and engine part. I think, its pretty simple, what quickly comes to my mind is to have two apis and 2,3 engine functions to validate, calculate and give the quote.
>
> one api which can get the catalogue data
> one which gets the payload and provide the quote
>
> engine:
> some validation functions to validate the data against rules, perhaps one function per rule
> one function to calculation the base price
>  other function gives the final quote
>
>
> What you think?

**P54** (Claude chat)
> what if designer selects three fabrics and miss the color of lets say second one, how the issue object in the api return tells the client side that which fabric field to highlight for error?

**P55** (Claude chat)
> in case user enters the fabric lines and in requirement screen needs to show the sum of all swatches as comapared to total book capacity, in case of error the sum will not provide by the api so i am assuming this needs to be calculated on FE side

**P56** (Claude chat)
> everything looks fine to me now

**P57** (Claude chat)
> i read all the points and looks reasonable, i will think about it while preparing for interview since this will be asked in interview

_None yet._

## 5. Architecture (Task 2)
**P58** (Claude chat)
> For architecture diagram, use Mermaid flowcharts and create the diagram on what is already decided for this prototype, dont add anything which is not part of the defined scope. Ask me if you need any additional information, ask me before creating. Answers I gave to Claude's questions before it drew the diagrams: two diagrams; no technology names; leave hosting off; show running parts only, not tests.

**P59** (Claude chat)
> 2 minor changes are needed on the diagram 1:
>
> diagram does not display what catalogue api returns in response to the client, it should also have a return arrow just like quote api has.
>
> the arrows of both apis towards loader gives the impression that both apis calls the data loader but loader is load once only on server start.

## 6. User interface design (Task 3)
**P60** (Claude chat)
> There is only one interface for this prototype, it will have one form with all the defined required inputs and quote result details. I am thinking of make the sketches for this interface in three possible state:
>
> Empty state: which is initial state
> Invalid state: when there will be some errors
> Valid state: When the quote is computed and displayed. Answers I gave to Claude's questions before it drew the sketches: Claude draws them in the chat; two columns; radio buttons.

## 7. Build and test (Task 4)

**P64** (Claude chat)
> The build was done with Claude Code, one backlog task at a time. For each task, `docs/ai-use.md` records what was asked, what was produced and what I reviewed. The prompts below are the ones from the Claude chat that prepared the build.

## 8. Documentation and packaging

_None yet._