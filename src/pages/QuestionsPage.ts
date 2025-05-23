import { quiz, quizPage } from "../globals.ts";
import { QuestionMode } from "../types/enum/QuestionMode.ts";
import { QuestionService } from "../services/QuestionService.ts";
import { ICategory } from "../types/interfaces/ICategory.ts";
import { Difficulty } from "../types/enum/Difficulty.ts";
import { disableEl, displayAlert, enableEl, getElementWrapper } from "../utils";
import Question from "../models/Question.ts";

const questionService = new QuestionService();

// language=HTML
const apiModeHtml: string = `
    <h2>API questions</h2>
    <p>Configure the API for retrieving questions</p>
    <select class="form-select" id="input-difficulty" data-testid="input-difficulty"></select>
    <select class="form-select mt-2" id="input-category" data-testid="input-category"></select>
    <button id="btn-fetch-questions" class="btn btn-primary mt-2" data-testid="btn-fetch-questions">Fetch questions</button>`;

// language=HTML
const customModeHtml: string = `
    <h2>Custom questions</h2>
    <div class="row mb-3">
        <label for="input-question" class="col-sm-2 col-form-label">Question</label>
        <div class="col-sm-10">
            <input class="form-control" id="input-question" data-testid="input-question">
        </div>
    </div>
    <div class="row mb-3">
        <label for="input-correct-answer" class="col-sm-2 col-form-label">Correct answer</label>
        <div class="col-sm-10">
            <input class="form-control" id="input-correct-answer" data-testid="input-correct-answer">
        </div>
    </div>
    <div class="row mb-3">
        <label for="input-incorrect-answer" class="col-sm-2 col-form-label">Incorrect answer</label>
        <div class="col-sm-10">
            <div class="input-group">
                <input id="input-incorrect-answer" type="text" class="form-control" aria-label="Recipient's username"
                       aria-describedby="button-addon2" data-testid="input-incorrect-answer">
                <button class="btn btn-outline-secondary" type="button" id="btn-add-incorrect-answer" data-testid="btn-add-incorrect-answer">Add</button>
            </div>
        </div>
    </div>
    <table class="table table-bordered">
        <thead>
        <tr>
            <th scope="col">Question</th>
            <th scope="col">Correct answer</th>
            <th scope="col">Incorrect answers</th>
        </tr>
        </thead>
        <tbody>
        <tr>
            <td id="output-question" data-testid="output-question"></td>
            <td>
                <ul id="output-correct-answer" data-testid="output-correct-answer">
                </ul>
            </td>
            <td>
                <ul id="output-incorrect-answers" data-testid="output-incorrect-answers">
                </ul>
            </td>
        </tr>
        </tbody>
    </table>
    <button type="submit" class="btn btn-primary" id="btn-submit-question" data-testid="btn-submit-question">Submit question</button>
`;

//language=HTML
const questionsHtml: string = `
    <h2 class="mt-2">Confirmed questions <span id="question-counter" data-testid="question-counter">(0/0)</span></h2>
    <div id="questions" data-testid="questions">No questions to display</div>
`;

const fillCategories = async () => {
    const select = getElementWrapper<HTMLSelectElement>("#input-category");
    const categories = await questionService.getCategories();
    console.log("Categories", categories)
    categories.forEach((c: ICategory) => {
        const option = document.createElement("option");
        option.value = c.id.toString();
        option.text = c.name;
        select.appendChild(option);
    });
}

const fillDifficulty = async () => {
    const select = getElementWrapper<HTMLSelectElement>("#input-difficulty");
    Object.keys(Difficulty).forEach(key => {
        const option = document.createElement("option");
        option.value = key.toLowerCase();
        option.text = key;
        select.appendChild(option);
    });
};

export class QuestionsPage {
    private tempQuestion = new Question("");

    public constructor() {
    }

    public init(contentElement: HTMLElement) {
        //language=HTML
        let htmlToShow = quiz.getQuestionMode() === QuestionMode.Api ? apiModeHtml : customModeHtml;
        const fullHtml = `
            <div class="row">
                <div class="col">
                    <p data-testid="intro">A quiz can not start without questions. Add questions to the quiz by fetching them from an API or by adding them manually.</p>
                </div>
            </div>
            <div class="row">
                <div class="col">${htmlToShow}</div>
                <div class="col">${questionsHtml}</div>
            </div>
            <hr>
            <div class="row">
                <div class="col">
                    <button class="btn btn-success w-100" id="btn-start-quiz" data-testid="btn-start-quiz" disabled>Start quiz</button>
                </div>
            </div>
        `;
        contentElement.innerHTML = fullHtml;
        this.updateQuestionList();

        if (quiz.getQuestionMode() === QuestionMode.Api) {

            fillCategories()
            fillDifficulty()

            const categorySelect = getElementWrapper<HTMLSelectElement>("#input-category")
            const difficultySelect = getElementWrapper<HTMLSelectElement>("#input-difficulty")

            const fetchBtn = getElementWrapper<HTMLButtonElement>("#btn-fetch-questions");
            fetchBtn.addEventListener("click", async () => {
                const categoryId = categorySelect.value;
                const difficulty = difficultySelect.value;

                disableEl(fetchBtn);
                const questions = await questionService.getQuestions(
                    quiz.quizDuration,
                    parseInt(categoryId),
                    difficulty
                );

                const mappedQuestions = questionService.mapQuestionsToQuestionModel(questions)
                quiz.questions = mappedQuestions;

                this.updateQuestionList();

                enableEl(getElementWrapper("#btn-start-quiz"));
            });

        }

        if (quiz.getQuestionMode() === QuestionMode.Custom) {
            const inputQuestion = getElementWrapper<HTMLInputElement>("#input-question");
            const inputCorrect = getElementWrapper<HTMLInputElement>("#input-correct-answer");
            const inputIncorrect = getElementWrapper<HTMLInputElement>("#input-incorrect-answer");

            const outputQuestion = document.getElementById("output-question")!;
            const outputCorrect = document.getElementById("output-correct-answer")!;
            const outputIncorrect = document.getElementById("output-incorrect-answers")!;

            const btnAddIncorrect = document.querySelector<HTMLButtonElement>("#btn-add-incorrect-answer")!;

            const incorrectAnswers: string[] = []

            inputQuestion.addEventListener("input", () => {
                outputQuestion.textContent = inputQuestion.value;
            });

            inputCorrect.addEventListener("input", () => {
                outputCorrect.innerHTML = `<li>${inputCorrect.value} </li>`;
            });

            btnAddIncorrect.addEventListener("click", () => {
                const val = inputIncorrect.value.trim()
                if (!val) {
                    displayAlert("Incorrect answer can not be empty")
                    return
                }

                incorrectAnswers.push(val)
                outputIncorrect.insertAdjacentHTML("beforeend", `<li>${val} </li>`);
                inputIncorrect.value = "";
            });

            const btnSubmit = getElementWrapper<HTMLButtonElement>("#btn-submit-question")

            btnSubmit.addEventListener("click", () => {

                const questionText = inputQuestion.value.trim()
                const correctAnswer = inputCorrect.value.trim()

                const wordCount = questionText.split(/\s+/).filter(w => w.length > 0).length
                if (wordCount < 4) {
                    displayAlert("Question should contain at least 4 words")
                    return
                }

                if (correctAnswer.length < 1) {
                    displayAlert("Question should contain at least 1 correct answer which can not be empty")
                    return
                }

                if (incorrectAnswers.length < 2) {
                    displayAlert("Question should contain at least 2 incorrect answers")
                    return
                }

                const question = new Question(questionText)

                question.addAnswer({
                    text: correctAnswer,
                    isCorrect: true
                })

                incorrectAnswers.forEach(val => {
                    question.addAnswer({
                        text: val,
                        isCorrect: false
                    })
                })

                quiz.questions.push(question)

                //veld resetten 
                inputQuestion.value = ""
                inputCorrect.value = ""
                inputIncorrect.value = ""
                outputQuestion.textContent = ""
                outputCorrect.innerHTML = ""
                outputIncorrect.innerHTML = ""
                incorrectAnswers.length = 0

                this.updateQuestionList()

                if (quiz.questions.length === quiz.quizDuration) {
                    enableEl(getElementWrapper("#btn-start-quiz"))
                    disableEl(btnSubmit)
                }
            })
        }
        getElementWrapper<HTMLButtonElement>("#btn-start-quiz").addEventListener("click", () => {
        quiz.startQuiz();
        quizPage.init(getElementWrapper("#content"))});
    }

    private updateQuestionList() {
        const questionList = getElementWrapper<HTMLUListElement>("#questions");
        // Clear the list
        questionList.innerHTML = "";
        // Set the title
        const title = getElementWrapper<HTMLHeadingElement>("#question-counter");
        title.textContent = `(${quiz.questions.length}/${quiz.quizDuration})`;
        // Add questions to the list
        if (quiz.questions.length > 0) {
            quiz.questions.forEach(p => {
                const li = document.createElement("li");
                li.textContent = p.toString()
                questionList.appendChild(li);
            });
        } else {
            const li = document.createElement("li");
            li.textContent = "No questions to display";
            questionList.appendChild(li);
        }
    }
}