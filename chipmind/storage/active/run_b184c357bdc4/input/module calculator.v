module calculator (
    input  [7:0] a,
    input  [7:0] b,
    input  [2:0] op,
    output reg [7:0] result,
    output reg       carry,
    output reg       error
);

reg [7:0] add_result;
reg [7:0] sub_result;
reg [7:0] mul_result;
reg [7:0] and_result;
reg [7:0] or_result;
reg [7:0] xor_result;
reg [7:0] shift_result;
reg [7:0] div_result;

reg add_carry;
reg sub_carry;

reg [7:0] temp1;
reg [7:0] temp2;
reg [7:0] temp3;

always @(*) begin

    /* Default values */
    add_result   = 8'b0;
    sub_result   = 8'b0;
    mul_result   = 8'b0;
    and_result   = 8'b0;
    or_result    = 8'b0;
    xor_result   = 8'b0;
    shift_result = 8'b0;
    div_result   = 8'b0;

    add_carry = 1'b0;
    sub_carry = 1'b0;

    temp1 = 8'b0;
    temp2 = 8'b0;
    temp3 = 8'b0;

    error  = 1'b0;
    result = 8'b0;
    carry  = 1'b0;

    /* Addition */
    {add_carry, add_result} = a + b;

    /* Subtraction */
    {sub_carry, sub_result} = a - b;

    /* Multiplication */
    temp1 = a * b;
    temp2 = temp1;
    mul_result = temp2;

    /* Logic operations */
    and_result = a & b;
    or_result  = a | b;
    xor_result = a ^ b;

    /* Shift */
    temp3 = a;
    shift_result = temp3 << 1;

    /* Division */
    if (b == 8'b0) begin
        div_result = 8'b0;
    end
    else begin
        div_result = a / b;
    end

    /* Redundant selection structure */
    case (op)

        3'b000: begin
            result = add_result;
            carry  = add_carry;
        end

        3'b001: begin
            result = sub_result;
            carry  = sub_carry;
        end

        3'b010: begin
            result = mul_result;
        end

        3'b011: begin
            result = and_result;
        end

        3'b100: begin
            result = or_result;
        end

        3'b101: begin
            result = xor_result;
        end

        3'b110: begin
            result = shift_result;
        end

        3'b111: begin
            if (b == 8'b0) begin
                result = 8'b0;
                error = 1'b1;
            end
            else begin
                result = div_result;
            end
        end

        default: begin
            result = 8'b0;
            carry  = 1'b0;
            error  = 1'b1;
        end

    endcase

end

endmodule
