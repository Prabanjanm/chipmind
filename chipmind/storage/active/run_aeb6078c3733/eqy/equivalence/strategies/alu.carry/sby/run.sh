STATUS=ERROR
sby -f alu.carry.sby > /dev/null && STATUS=$(awk '{print $1}' alu.carry/status)
echo $STATUS > status
case $STATUS in
    PASS)
        echo "Proved equivalence of partition 'alu.carry' using strategy 'sby'"
    ;;
    FAIL)
        echo "Could not prove equivalence of partition 'alu.carry' using strategy 'sby': partitions not equivalent"
    ;;
    UNKNOWN)
        echo "Could not prove equivalence of partition 'alu.carry' using strategy 'sby': equivalence unknown"
    ;;
    TIMEOUT)
        echo "Could not prove equivalence of partition 'alu.carry' using strategy 'sby': timeout"
    ;;
    *)
        cat alu.carry/ERROR 2> /dev/null
        echo "Execution of strategy 'sby' on partition 'alu.carry' encountered an error."
        echo "More details can be found in 'equivalence/strategies/alu.carry/sby/alu.carry/logfile.txt'."
        exit 1
    ;;
esac
exit 0

